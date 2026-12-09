// UEFA club competitions (Champions League, Europa League, Conference League)
// come from UEFA's own match feed: the main calendar feed does not carry them.

const HOST = "https://match.uefa.com/v5";
const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
  Accept: "application/json",
  Referer: "https://www.uefa.com/",
};

export const EURO_CUPS = [
  {
    id: "uefa/ucl",
    key: "ucl",
    cupId: "1",
    name: "Champions League",
    name_ar: "دوري أبطال أوروبا",
  },
  {
    id: "uefa/uel",
    key: "uel",
    cupId: "14",
    name: "Europa League",
    name_ar: "الدوري الأوروبي",
  },
  {
    id: "uefa/uecl",
    key: "uecl",
    cupId: "2019",
    name: "Conference League",
    name_ar: "دوري المؤتمرات الأوروبي",
  },
];

const CACHE = new Map();
const TTL = 30 * 60_000;

function seasonYear() {
  const now = new Date();
  return now.getUTCMonth() >= 6 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
}

function seasonLabel(year) {
  return `${year - 1}/${String(year).slice(2)}`;
}

async function getJson(url) {
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`Feed responded ${res.status}`);
  return res.json();
}

function roundName(match) {
  return String(match?.round?.translations?.name?.EN || match?.round?.phase || "");
}

function teamOf(team) {
  const translations = team?.translations || {};
  return {
    id: String(team?.id || ""),
    name: translations.displayName?.EN || team?.internationalName || "",
    name_ar: translations.displayName?.AR || translations.displayName?.EN || "",
    logo: team?.mediumLogoUrl || team?.logoUrl || "",
  };
}

function stateOf(status) {
  const value = String(status || "").toUpperCase();
  if (value.includes("FINISHED")) return "finished";
  if (value.includes("LIVE") || value.includes("PLAYING") || value.includes("HALF") || value.includes("INTERRUPT")) {
    return "live";
  }
  return "upcoming";
}

function rowOf(match) {
  const state = stateOf(match.status);
  const played = state === "finished" || state === "live";
  const total = match.score?.total || {};
  const pens = match.score?.penalty || {};
  const hasPens = pens.home !== undefined && pens.home !== null && pens.away !== undefined && pens.away !== null;
  const home = teamOf(match.homeTeam);
  const away = teamOf(match.awayTeam);
  return {
    id: `uefa-${match.id}`,
    external: true,
    kickoff: match.kickOffTime?.dateTime || null,
    round: roundName(match) || null,
    home: { ...home, score: played ? Number(total.home ?? 0) : null, red: 0 },
    away: { ...away, score: played ? Number(total.away ?? 0) : null, red: 0 },
    status: {
      type: state,
      label: hasPens && state === "finished" ? `${pens.home}-${pens.away} PENS` : null,
      score_str: played ? `${total.home ?? 0} - ${total.away ?? 0}` : null,
    },
  };
}

// League phase table: points, then goal difference, then goals scored.
function buildTable(matches) {
  const table = new Map();
  const touch = (team) => {
    if (!table.has(team.id)) {
      table.set(team.id, {
        id: team.id,
        name: team.name,
        logo: team.logo,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goals: 0,
        against: 0,
        diff: 0,
        points: 0,
      });
    }
    return table.get(team.id);
  };

  for (const match of matches) {
    const home = teamOf(match.homeTeam);
    const away = teamOf(match.awayTeam);
    if (!home.id || !away.id) continue;
    const homeRow = touch(home);
    const awayRow = touch(away);
    if (stateOf(match.status) !== "finished") continue;

    const total = match.score?.total || {};
    const homeGoals = Number(total.home ?? 0);
    const awayGoals = Number(total.away ?? 0);

    homeRow.played += 1;
    awayRow.played += 1;
    homeRow.goals += homeGoals;
    homeRow.against += awayGoals;
    awayRow.goals += awayGoals;
    awayRow.against += homeGoals;

    if (homeGoals > awayGoals) {
      homeRow.wins += 1;
      awayRow.losses += 1;
      homeRow.points += 3;
    } else if (homeGoals < awayGoals) {
      awayRow.wins += 1;
      homeRow.losses += 1;
      awayRow.points += 3;
    } else {
      homeRow.draws += 1;
      awayRow.draws += 1;
      homeRow.points += 1;
      awayRow.points += 1;
    }
  }

  return [...table.values()]
    .map((row) => ({ ...row, diff: row.goals - row.against }))
    .sort(
      (a, b) => b.points - a.points || b.diff - a.diff || b.goals - a.goals || a.name.localeCompare(b.name)
    )
    .map((row, index) => ({ ...row, position: index + 1 }));
}

// Goal scorers come from each finished match, so the season's top scorers are
// counted from the goals actually scored in the competition proper.
async function buildScorers(matches) {
  const tally = new Map();
  const finished = matches.filter((match) => stateOf(match.status) === "finished");
  let cursor = 0;

  const runners = Array.from({ length: Math.min(20, finished.length) }, async () => {
    while (cursor < finished.length) {
      const match = finished[cursor++];
      try {
        const detail = await getJson(`${HOST}/matches/${match.id}`);
        for (const goal of detail.playerEvents?.scorers || []) {
          if (String(goal.goalType || "").toUpperCase() === "OWN_GOAL") continue;
          const player = goal.player || {};
          const name =
            player.internationalName || [player.firstName, player.lastName].filter(Boolean).join(" ").trim();
          if (!name) continue;

          const key = String(player.id || name);
          const clubId = String(player.clubId || "");
          const team =
            clubId && clubId === String(match.homeTeam?.id)
              ? teamOf(match.homeTeam).name
              : clubId && clubId === String(match.awayTeam?.id)
                ? teamOf(match.awayTeam).name
                : "";

          const entry =
            tally.get(key) || { id: key, name, team, logo: player.imageUrl || "", goals: 0, penalties: 0 };
          entry.goals += 1;
          if (String(goal.goalType || "").toUpperCase() === "PENALTY") entry.penalties += 1;
          if (!entry.team && team) entry.team = team;
          tally.set(key, entry);
        }
      } catch {
        // a single match without goal data does not break the list
      }
    }
  });

  await Promise.all(runners);

  return [...tally.values()]
    .sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name))
    .slice(0, 15)
    .map((row, index) => ({ ...row, position: index + 1 }));
}

export async function loadEuroCup(id) {
  const cup = EURO_CUPS.find((item) => item.id === id);
  if (!cup) throw new Error("Competition not found");

  const hit = CACHE.get(cup.id);
  if (hit && Date.now() - hit.at < TTL) return hit.data;

  const season = seasonYear();
  const matches = await getJson(
    `${HOST}/matches?competitionId=${cup.cupId}&seasonYear=${season}&offset=0&limit=500`
  );
  if (!Array.isArray(matches) || matches.length === 0) throw new Error("Competition not found");

  const proper = matches.filter((match) => !/qualifying/i.test(roundName(match)));
  const pool = proper.length > 0 ? proper : matches;
  const phase = pool.filter((match) => /league phase|^group/i.test(roundName(match)));
  const rows = buildTable(phase.length > 0 ? phase : pool);

  const played = pool
    .filter((match) => stateOf(match.status) === "finished")
    .sort((a, b) => String(b.kickOffTime?.dateTime || "").localeCompare(String(a.kickOffTime?.dateTime || "")));
  const next = pool
    .filter((match) => stateOf(match.status) === "upcoming")
    .sort((a, b) => String(a.kickOffTime?.dateTime || "").localeCompare(String(b.kickOffTime?.dateTime || "")));

  const scorers = await buildScorers(pool).catch(() => []);

  const data = {
    competition: { name: cup.name, name_ar: cup.name_ar, country: "Europe", region: "europe" },
    season: seasonLabel(season),
    groups: rows.length > 0 ? [{ key: cup.key, name: null, rows }] : [],
    legend: [],
    matches: [...played.slice(0, 8), ...next.slice(0, 6)].map(rowOf),
    scorers,
  };

  CACHE.set(cup.id, { at: Date.now(), data });
  return data;
}
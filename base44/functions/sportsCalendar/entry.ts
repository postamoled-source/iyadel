import { arabChannels, mergeTv } from "../../shared/arabTv.ts";
import { EURO_CUPS, loadEuroCup } from "../../shared/uefaCups.ts";

const UA = {
  "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
  Accept: "application/json",
  Referer: "https://www.livescore.com/",
};

const API = "https://prod-cdn-public-api.livescore.com/v1/api/app";
const LOGO = "https://storage.lsmedia1.com/images/team/medium/";
const CACHE = new Map();
const TTL_LIVE = 60_000;
const TTL_PAST = 10 * 60_000;
const MAX_DAYS = 45;

const REGIONS = [
  { key: "arab", en: "Arab World", ar: "العالم العربي" },
  { key: "europe", en: "Europe", ar: "أوروبا" },
  { key: "africa", en: "Africa", ar: "أفريقيا" },
  { key: "asia", en: "Asia", ar: "آسيا" },
  { key: "americas", en: "Americas", ar: "الأمريكتان" },
  { key: "world", en: "World", ar: "البطولات العالمية" },
];

const ARAB = new Set([
  "Morocco", "Algeria", "Tunisia", "Libya", "Egypt", "Saudi Arabia", "Qatar",
  "United Arab Emirates", "UAE", "Kuwait", "Bahrain", "Oman", "Jordan", "Lebanon",
  "Iraq", "Syria", "Yemen", "Palestine", "Sudan", "Mauritania", "Somalia", "Djibouti", "Comoros",
]);

const EUROPE = new Set([
  "Europe", "England", "Spain", "Italy", "Germany", "France", "Portugal", "Netherlands",
  "Belgium", "Turkiye", "Turkey", "Greece", "Scotland", "Wales", "Ireland", "Republic of Ireland",
  "Northern Ireland", "Austria", "Switzerland", "Denmark", "Sweden", "Norway", "Finland",
  "Iceland", "Poland", "Czech Republic", "Czechia", "Slovakia", "Slovenia", "Croatia", "Serbia",
  "Bosnia and Herzegovina", "Montenegro", "North Macedonia", "Albania", "Kosovo", "Bulgaria",
  "Romania", "Hungary", "Ukraine", "Russia", "Belarus", "Moldova", "Georgia", "Armenia",
  "Azerbaijan", "Kazakhstan", "Cyprus", "Malta", "Luxembourg", "Estonia", "Latvia", "Lithuania",
  "Andorra", "San Marino", "Gibraltar", "Faroe Islands", "Israel",
]);

const AFRICA = new Set([
  "Africa", "South Africa", "Nigeria", "Ghana", "Kenya", "Cameroon", "Ivory Coast",
  "Côte d'Ivoire", "Senegal", "Mali", "Burkina Faso", "Zambia", "Zimbabwe", "Uganda",
  "Tanzania", "Ethiopia", "Angola", "Mozambique", "Congo", "DR Congo", "Gabon", "Guinea",
  "Benin", "Togo", "Niger", "Chad", "Malawi", "Rwanda", "Burundi", "Namibia", "Botswana",
  "Madagascar", "Mauritius", "Seychelles", "Cape Verde", "Gambia", "Sierra Leone", "Liberia",
  "Equatorial Guinea", "South Sudan", "Eritrea", "Lesotho", "Eswatini",
  "Central African Republic", "Guinea-Bissau",
]);

const ASIA = new Set([
  "Asia", "Japan", "South Korea", "Korea Republic", "China", "Australia", "India", "Iran",
  "Uzbekistan", "Thailand", "Vietnam", "Indonesia", "Malaysia", "Singapore", "Philippines",
  "Hong Kong", "Taiwan", "Myanmar", "Cambodia", "Laos", "Bangladesh", "Pakistan", "Sri Lanka",
  "Nepal", "Maldives", "Tajikistan", "Turkmenistan", "Kyrgyzstan", "Mongolia", "North Korea",
  "Brunei", "Bhutan", "Afghanistan", "Guam",
]);

const AMERICAS = new Set([
  "Americas", "North & Central America", "South America", "USA", "United States", "Canada",
  "Mexico", "Brazil", "Argentina", "Uruguay", "Paraguay", "Chile", "Colombia", "Peru",
  "Ecuador", "Bolivia", "Venezuela", "Costa Rica", "Honduras", "Guatemala", "El Salvador",
  "Panama", "Nicaragua", "Jamaica", "Trinidad and Tobago", "Haiti", "Dominican Republic",
  "Cuba", "Puerto Rico", "Suriname", "Guyana", "Belize", "Curacao", "Aruba", "Barbados",
]);

const WORLD = new Set(["World", "International", "International Friendlies", "Club Friendlies"]);

// Lower divisions, youth, women's and friendly filler are left out so the day
// list stays focused on the competitions people actually follow.
const SKIP = /(league 1|league 2|national league|northern premier|southern league|isthmian|oberliga|regionalliga|serie c|serie d|liga 3|2\. bundesliga|championnat national|liga portugal 2|laliga 2|serie b|vtora liga|erovnuli liga 2|super league 2|nb ii|liga leumit|azadegan|\bi liga\b|liga ii|baller league|premier league 2|women|friendlies|\bu1[5-9]\b|\bu2[0-3]\b)/i;

// Domestic leagues left out of the competition picker on request.
const BLOCKED = /^(Nigeria\|NPFL|Kenya\|Premier League|Tanzania\|Premier League)$/i;

// Competitions that play once a season and therefore rarely fall inside the
// discovery window; they are always offered in the picker.
const CURATED = [
  { id: "morocco/cup/21011", name: "Throne Cup", country: "Morocco", region: "arab", kind: "cup", match: /cup|throne/i },
  { id: "africa/caf-super-cup/26634", name: "CAF Super Cup", country: "Africa", region: "africa", kind: "cup", match: /super ?cup/i },
  { id: "fifa/u17", name: "U-17 World Cup", country: "World", region: "world", kind: "national", match: /u-?17/i },
];

const CONTINENTAL = [
  "Champions League", "Europa League", "Conference League", "Super Cup", "Nations League",
  "European Championship", "World Cup", "Copa America", "Africa Cup of Nations", "Asian Cup",
  "Gold Cup", "Copa Libertadores", "Copa Sudamericana", "Champions Cup",
  "AFC Champions League Elite", "AFC Champions League Two", "CAF Champions League",
  "CAF Confederation Cup", "AFC Challenge League", "Arab Club Champions Cup", "Gulf Cup",
  "Olympic", "Knockout Stages",
];

const COUNTRY_RANK = [
  "England", "Spain", "Italy", "Germany", "France", "Portugal", "Netherlands", "Turkiye",
  "Belgium", "Brazil", "Argentina", "USA", "Mexico", "Japan",
];

// Only the Arab competitions people actually follow; the weaker leagues are
// left out so the region stays short.
const ARAB_COUNTRY_RANK = [
  "Morocco", "Egypt", "Saudi Arabia", "Algeria", "Tunisia", "Qatar", "United Arab Emirates",
  "Iraq", "Jordan",
];

const EUROPE_RANK = [
  "Europe", "England", "Spain", "Italy", "Germany", "France", "Portugal", "Netherlands",
  "Turkiye", "Belgium", "Scotland", "Greece", "Poland", "Croatia", "Serbia", "Ukraine",
  "Czech Republic", "Austria", "Switzerland", "Denmark", "Sweden", "Norway", "Romania",
  "Hungary", "Bulgaria", "Israel", "Cyprus", "Russia", "Slovakia", "Slovenia",
];

const AFRICA_RANK = [
  "Africa", "South Africa", "Nigeria", "Kenya", "Tanzania", "Cameroon", "Ghana",
  "Ivory Coast", "Senegal", "Zambia", "Uganda", "Angola", "Mozambique", "DR Congo",
  "Ethiopia", "Rwanda", "Zimbabwe", "Mali", "Guinea", "Benin", "Togo", "Gabon",
];

const ASIA_RANK = [
  "Asia", "Japan", "South Korea", "Korea Republic", "Australia", "China", "Iran",
  "Uzbekistan", "India", "Thailand", "Vietnam", "Indonesia", "Malaysia", "Singapore",
  "Hong Kong", "Philippines", "Taiwan", "Myanmar", "Cambodia", "Bangladesh", "Nepal",
  "Tajikistan", "Turkmenistan", "Kyrgyzstan",
];

const AMERICAS_RANK = [
  "Americas", "USA", "United States", "Mexico", "Brazil", "Argentina", "Colombia",
  "Chile", "Peru", "Ecuador", "Uruguay", "Paraguay", "Bolivia", "Venezuela",
  "Costa Rica", "Honduras", "Guatemala", "El Salvador", "Panama", "Jamaica",
];

const COUNTRY_ORDER = {
  arab: ARAB_COUNTRY_RANK,
  europe: EUROPE_RANK,
  africa: AFRICA_RANK,
  asia: ASIA_RANK,
  americas: AMERICAS_RANK,
  world: ["World", "International", "World Cup"],
};

const AR_NAMES = {
  "Morocco|Botola Pro": "البطولة الاحترافية المغربية",
  "Morocco|Throne Cup": "كأس العرش المغربي",
  "Egypt|Premier League": "الدوري المصري الممتاز",
  "Egypt|Cup": "كأس مصر",
  "Egypt|League Cup": "كأس الرابطة المصرية",
  "Algeria|Ligue 1": "الدوري الجزائري",
  "Algeria|Cup": "كأس الجزائر",
  "Tunisia|Ligue 1": "الدوري التونسي",
  "Tunisia|Cup": "كأس تونس",
  "Saudi Arabia|Pro League": "دوري روشن السعودي",
  "Saudi Arabia|King's Cup": "كأس خادم الحرمين الشريفين",
  "Saudi Arabia|Super Cup": "كأس السوبر السعودي",
  "Qatar|Stars League": "دوري نجوم قطر",
  "Qatar|Emir Cup": "كأس أمير قطر",
  "United Arab Emirates|Pro League": "دوري أدنوك الإماراتي",
  "United Arab Emirates|President's Cup": "كأس رئيس الدولة",
  "Kuwait|Premier League": "الدوري الكويتي",
  "Iraq|Iraqi League": "الدوري العراقي",
  "Jordan|Jordanian League": "الدوري الأردني",
  "Libya|Premier League": "الدوري الليبي",
  "Europe|Champions League": "دوري أبطال أوروبا",
  "Europe|Europa League": "الدوري الأوروبي",
  "Europe|Conference League": "دوري المؤتمرات الأوروبي",
  "Europe|Super Cup": "كأس السوبر الأوروبي",
  "Europe|Nations League": "دوري الأمم الأوروبية",
  "Europe|European Championship": "كأس أمم أوروبا",
  "England|Premier League": "الدوري الإنجليزي الممتاز",
  "England|FA Cup": "كأس الاتحاد الإنجليزي",
  "England|League Cup": "كأس الرابطة الإنجليزية",
  "Spain|LaLiga": "الدوري الإسباني",
  "Spain|Copa del Rey": "كأس ملك إسبانيا",
  "Italy|Serie A": "الدوري الإيطالي",
  "Italy|Coppa Italia": "كأس إيطاليا",
  "Germany|Bundesliga": "الدوري الألماني",
  "Germany|DFB Cup": "كأس ألمانيا",
  "France|Ligue 1": "الدوري الفرنسي",
  "France|Coupe de France": "كأس فرنسا",
  "Portugal|Primeira Liga": "الدوري البرتغالي",
  "Netherlands|Eredivisie": "الدوري الهولندي",
  "Turkiye|Süper Lig": "الدوري التركي",
  "Brazil|Serie A": "الدوري البرازيلي",
  "Argentina|Liga Profesional": "الدوري الأرجنتيني",
  "USA|MLS": "الدوري الأمريكي",
  "Asia|AFC Champions League Elite": "دوري أبطال آسيا للنخبة",
  "Asia|AFC Champions League Two": "دوري أبطال آسيا 2",
  "Africa|CAF Super Cup": "كأس السوبر الأفريقي",
  "Africa|CAF Champions League": "دوري أبطال أفريقيا",
  "Africa|CAF Confederation Cup": "كأس الكونفدرالية الأفريقية",
  "World|World Cup": "كأس العالم",
  "World|U-17 World Cup": "كأس العالم للناشئين تحت 17 سنة",
  "World|Club World Cup": "كأس العالم للأندية",
  "Saudi Arabia|Saudi Professional League": "دوري روشن السعودي",
  "Qatar|Qatar Stars League": "دوري نجوم قطر",
  "Tunisia|Ligue I": "الدوري التونسي",
  "United Arab Emirates|Pro League": "دوري أدنوك الإماراتي",
  "Iraq|Iraq Stars League": "دوري نجوم العراق",
  "Jordan|Pro League": "الدوري الأردني",
  "Bahrain|Premier League": "الدوري البحريني",
  "Oman|Professional League": "الدوري العماني",
  "Egypt|2. Division A": "دوري القسم الثاني المصري",
  "Africa|Champions League": "دوري أبطال أفريقيا",
  "Africa|Confederation Cup": "كأس الكونفدرالية الأفريقية",
  "International|Knockout Stages": "الأدوار الإقصائية",
  "International|Central American Cup": "كأس أمريكا الوسطى",
  "International|CONCACAF Caribbean Cup": "كأس الكاريبي",
  "Belgium|Belgian Pro League": "الدوري البلجيكي",
  "Greece|Super League": "الدوري اليوناني",
  "Scotland|Premiership": "الدوري الاسكتلندي",
  "Poland|Ekstraklasa": "الدوري البولندي",
  "Croatia|HNL": "الدوري الكرواتي",
  "Serbia|Super Liga": "الدوري الصربي",
  "Ukraine|Premier League": "الدوري الأوكراني",
  "Russia|Premier League": "الدوري الروسي",
  "Switzerland|Super League": "الدوري السويسري",
  "Austria|Bundesliga": "الدوري النمساوي",
  "Denmark|Superliga": "الدوري الدنماركي",
  "Sweden|Allsvenskan": "الدوري السويدي",
  "Norway|Eliteserien": "الدوري النرويجي",
  "Czech Republic|1st League": "الدوري التشيكي",
  "Romania|Liga 1": "الدوري الروماني",
  "Hungary|NB I": "الدوري المجري",
  "Bulgaria|Parva Liga": "الدوري البلغاري",
  "Israel|Premier League": "الدوري الإسرائيلي",
  "Cyprus|1st Division": "الدوري القبرصي",
  "Holland|KNVB Beker": "كأس هولندا",
  "Turkey|Turkiye Cup": "كأس تركيا",
  "Belgium|Belgian Cup": "كأس بلجيكا",
  "Greece|Greece Cup": "كأس اليونان",
  "Romania|Romanian Cup": "كأس رومانيا",
  "Scotland|Scottish Cup": "كأس اسكتلندا",
  "Denmark|DBU Pokalen": "كأس الدنمارك",
  "Poland|Cup": "كأس بولندا",
  "Switzerland|Cup": "كأس سويسرا",
  "Croatia|Cup": "كأس كرواتيا",
  "Czech Republic|Cup": "كأس التشيك",
  "Slovakia|Slovak Cup": "كأس سلوفاكيا",
  "Japan|J1 League": "الدوري الياباني",
  "Australia|A-League": "الدوري الأسترالي",
  "India|Super League": "الدوري الهندي",
  "India|Indian Football League": "الدوري الهندي",
  "Indonesia|Super League": "الدوري الإندونيسي",
  "Malaysia|Super League": "الدوري الماليزي",
  "Thailand|Thai League": "الدوري التايلاندي",
  "Vietnam|V-League": "الدوري الفيتنامي",
  "Iran|Persian Gulf Pro League": "دوري المحترفين الإيراني",
  "Uzbekistan|Super League": "الدوري الأوزبكي",
  "Hong Kong|Premier League": "الدوري الهونغ كونغي",
  "Singapore|Singapore Premier League": "الدوري السنغافوري",
  "Mexico|Liga MX": "الدوري المكسيكي",
  "Argentina|Copa Argentina": "كأس الأرجنتين",
  "Colombia|Primera A": "الدوري الكولومبي",
  "Chile|Primera Division": "الدوري التشيلي",
  "Peru|Liga 1": "الدوري البيروفي",
  "Ecuador|Serie A": "الدوري الإكوادوري",
  "Paraguay|Division Profesional": "الدوري الباراغواياني",
  "Uruguay|Liga AUF Uruguaya": "الدوري الأوروغوياني",
  "Bolivia|Primera Division": "الدوري البوليفي",
  "Venezuela|Primera Division": "الدوري الفنزويلي",
  "South Africa|Premiership": "الدوري الجنوب أفريقي",
  "Nigeria|NPFL": "الدوري النيجيري",
  "Kenya|Premier League": "الدوري الكيني",
  "Tanzania|Premier League": "الدوري التنزاني",
  "Cameroon|Elite 1": "الدوري الكاميروني",
};

function regionOf(country) {
  if (ARAB.has(country)) return "arab";
  if (WORLD.has(country)) return "world";
  if (EUROPE.has(country)) return "europe";
  if (AFRICA.has(country)) return "africa";
  if (ASIA.has(country)) return "asia";
  if (AMERICAS.has(country)) return "americas";
  return null;
}

function arName(country, name) {
  return AR_NAMES[`${country}|${name}`] || name;
}

// The feed names some cups generically ("Cup"), so they get their real name.
const NAME_FIX = { "Morocco|Cup": "Throne Cup" };

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function shiftDate(date, days) {
  const t = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(t)) return null;
  return new Date(t + days * 86_400_000).toISOString().slice(0, 10);
}

function validDate(value) {
  const d = String(value || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
  const t = Date.parse(d + "T00:00:00Z");
  if (Number.isNaN(t)) return null;
  const days = (t - Date.now()) / 86_400_000;
  if (days < -MAX_DAYS || days > MAX_DAYS) return null;
  return d;
}

function parseStart(value) {
  const s = String(value || "");
  if (!/^\d{14}$/.test(s)) return null;
  const iso = `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}T${s.slice(8, 10)}:${s.slice(10, 12)}:${s.slice(12, 14)}Z`;
  const t = Date.parse(iso);
  return Number.isNaN(t) ? null : new Date(t).toISOString();
}

function toNum(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function mapState(eps) {
  const s = String(eps || "").trim();
  if (!s || /^NS$/i.test(s)) return "upcoming";
  if (/^(FT|AET|AP|AW)$/i.test(s)) return "finished";
  if (/^(Postp\.?|PP)$/i.test(s)) return "postponed";
  if (/^(Canc\.?|Aband\.?|Abd\.?|Susp\.?)$/i.test(s)) return "canceled";
  if (/^(HT|Pen\.?|Pen|Break|Live)$/i.test(s)) return "live";
  if (/^\d+'/.test(s)) return "live";
  return "upcoming";
}

function normalizeEvent(event, meta) {
  const state = mapState(event.Eps);
  const played = state === "live" || state === "finished";
  const home = event.T1?.[0] || {};
  const away = event.T2?.[0] || {};
  return {
    id: String(event.Eid),
    competition: meta.name,
    competition_ar: meta.ar,
    region: meta.region,
    kickoff: parseStart(event.Esd),
    home: {
      id: home.ID ? String(home.ID) : null,
      name: String(home.Nm || ""),
      logo: home.Img ? LOGO + home.Img : "",
      score: played ? toNum(event.Tr1) : null,
      red: 0,
    },
    away: {
      id: away.ID ? String(away.ID) : null,
      name: String(away.Nm || ""),
      logo: away.Img ? LOGO + away.Img : "",
      score: played ? toNum(event.Tr2) : null,
      red: 0,
    },
    status: {
      type: state,
      label: state === "live" ? String(event.Eps) : null,
      score_str: played ? `${event.Tr1 ?? 0} - ${event.Tr2 ?? 0}` : null,
    },
  };
}

function byKickoff(a, b) {
  return String(a.kickoff || "").localeCompare(String(b.kickoff || ""));
}

function compRank(name) {
  const index = CONTINENTAL.findIndex((entry) => name === entry || name.startsWith(entry));
  return index === -1 ? 999 : index;
}

function compareSections(a, b, regionKey) {
  const order = COUNTRY_ORDER[regionKey] || COUNTRY_RANK;
  const rankA = order.indexOf(a.country);
  const rankB = order.indexOf(b.country);
  return (
    compRank(a.name) - compRank(b.name) ||
    minorRank(a.name) - minorRank(b.name) ||
    (rankA === -1 ? 99 : rankA) - (rankB === -1 ? 99 : rankB) ||
    a.name.localeCompare(b.name)
  );
}

async function getJson(url) {
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(12_000) });
  if (!res.ok) throw new Error(`Feed responded ${res.status}`);
  return res.json();
}

async function fetchDay(date) {
  const key = `day:${date}`;
  const hit = CACHE.get(key);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.data;

  const json = await getJson(`${API}/date/soccer/${date.replace(/-/g, "")}/0`);

  const sections = [];
  const index = new Map();
  for (const stage of json.Stages || []) {
    const country = String(stage.Cnm || "");
    const name = String(stage.Snm || "");
    const region = regionOf(country);
    if (!region || !name || SKIP.test(name)) continue;

    const events = (stage.Events || []).filter((e) => e?.T1?.[0]?.Nm && e?.T2?.[0]?.Nm);
    if (events.length === 0) continue;

    const meta = { name, ar: arName(country, name), region };
    const section = {
      id: String(stage.Sid || `${country}-${name}`),
      name,
      name_ar: meta.ar,
      region,
      country,
      logo: "",
      ccd: String(stage.Ccd || ""),
      scd: String(stage.Scd || ""),
      comp: String(stage.CompN || ""),
      badge: String(stage.badgeUrl || ""),
      matches: events.map((event) => normalizeEvent(event, meta)).sort(byKickoff),
    };
    for (const event of events) index.set(String(event.Eid), { event, section });
    sections.push(section);
  }

  // The U-17 World Cup is missing from this feed, so its day comes from FIFA.
  const fifa = await loadFifaData().catch(() => null);
  const fifaDay = (fifa?.matches || []).filter(
    (match) => String(match.kickoff || "").slice(0, 10) === date
  );
  if (fifaDay.length > 0) {
    sections.push({
      id: "fifa-u17",
      name: U17.name,
      name_ar: arName(U17.country, U17.name),
      region: U17.region,
      country: U17.country,
      logo: "",
      fifa: true,
      matches: fifaDay.sort(byKickoff),
    });
  }

  const regions = REGIONS.map((region) => ({
    key: region.key,
    name: region.en,
    name_ar: region.ar,
    sections: sections.filter((s) => s.region === region.key).sort((a, b) => compareSections(a, b, region.key)),
  })).filter((region) => region.sections.length > 0);

  const all = sections.flatMap((section) => section.matches);
  const live = all.filter((match) => match.status.type === "live").sort(byKickoff);
  const cutoff = Date.now() - 9 * 3_600_000;

  const data = {
    date,
    updated_at: new Date().toISOString(),
    regions,
    totals: { matches: all.length, competitions: sections.length, live: live.length },
    live_matches: live,
    recent_results:
      date === todayKey()
        ? all
            .filter((m) => m.status.type === "finished" && m.kickoff && Date.parse(m.kickoff) >= cutoff)
            .sort((a, b) => byKickoff(b, a))
            .slice(0, 12)
        : [],
  };

  const payload = { data, index };
  const hasLive = live.length > 0 || date === todayKey();
  CACHE.set(key, { at: Date.now(), ttl: hasLive ? TTL_LIVE : TTL_PAST, data: payload });
  if (CACHE.size > 80) CACHE.delete(CACHE.keys().next().value);
  return payload;
}

// "Copa del Rey: Round 2" / "Romanian Cup: Group B" -> "Copa del Rey"
function cleanName(name) {
  const base = String(name || "").split(":")[0].trim();
  return base
    .replace(
      /\s*[-–]?\s*(round|group|qualification|play-?offs?|knockout|final stage|closing|relegation|promotion|championship group|apertura|clausura)\b.*$/i,
      ""
    )
    .trim();
}

// Second and third tiers are pushed to the bottom of the competition picker
// instead of being hidden, so every league stays reachable.
const MINOR =
  /(\b[2-9]\.\s|\b(ii|iii)\b|division [bc]\b|segunda|primera b|primera c|rfef|primavera|women|u-?1\d|u-?2\d|reserve|academy|challenger|national division|eerste|tweede|esiliiga|superettan|meistriliiga|prva nl|nacional b|federal a|liga de expansion|primera premier|liga premier|1st lig|2nd lig|1st division|2nd division|1\. division|2\. liga|2nd league|2\. snl|ii liga|elite 1|1-cfl|championship\b|trophy|league cup|super ?cup|supercopa|charity|shield)/i;

function minorRank(name) {
  return MINOR.test(String(name || "")) ? 1 : 0;
}

// Each competition sits in one of three groups inside its continent.
const NATIONAL_TEAM =
  /(nations league|european championship|world cup|cup of nations|asian cup|gold cup|copa america|confederations|friendlies|qualification|qualifiers|olympic|gulf cup|arab cup|afcon)/i;
const CUP_NAME = /(cup|copa|coppa|taça|taca|coupe|pokal|beker|trophy|kupa|puchar|shield|knockout)/i;
const KIND_ORDER = { league: 0, cup: 1, national: 2 };

// Continental competitions belong to no single country, so they are never trimmed.
const CONTINENT_COUNTRIES = new Set([
  "Europe", "Africa", "Asia", "Americas", "World", "International",
  "North & Central America", "South America",
]);

function kindOf(country, name) {
  const value = String(name || "");
  if (NATIONAL_TEAM.test(value)) return "national";
  return CUP_NAME.test(value) ? "cup" : "league";
}

// One league and one cup per country keeps every continent readable: the
// weaker domestic competitions only made the picker long.
function trimWeak(items) {
  const kept = items.filter((item) => CONTINENT_COUNTRIES.has(item.country));
  const byCountry = new Map();
  for (const item of items) {
    if (CONTINENT_COUNTRIES.has(item.country)) continue;
    const key = `${item.country}|${item.kind}`;
    if (!byCountry.has(key)) byCountry.set(key, []);
    byCountry.get(key).push(item);
  }
  for (const list of byCountry.values()) {
    list.sort(
      (a, b) =>
        minorRank(a.name) - minorRank(b.name) ||
        compRank(a.name) - compRank(b.name) ||
        a.name.localeCompare(b.name)
    );
    kept.push(...(list[0].kind === "national" ? list : list.slice(0, 1)));
  }
  return kept;
}

function compareItems(a, b, regionKey) {
  return (KIND_ORDER[a.kind] ?? 3) - (KIND_ORDER[b.kind] ?? 3) || compareSections(a, b, regionKey);
}

// Only the strongest few countries of each continent keep their competitions,
// which is what turns a 180-entry list into something browsable.
const REGION_COUNTRY_CAP = { arab: 9, europe: 10, africa: 6, asia: 6, americas: 7, world: 30 };

function capCountries(items, regionKey) {
  const allowed = new Set();
  for (const item of items) {
    if (allowed.size >= (REGION_COUNTRY_CAP[regionKey] ?? 12)) break;
    allowed.add(item.country);
  }
  return items.filter((item) => allowed.has(item.country));
}

// Continental competitions and domestic cups only play every few weeks, so the
// discovery window is wide enough to always pick them up.
const COMPETITION_DAYS = 20;
const TTL_COMPETITIONS = 6 * 3_600_000;

async function pool(items, limit, worker) {
  const out = new Array(items.length);
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      out[index] = await worker(items[index]).catch(() => null);
    }
  });
  await Promise.all(runners);
  return out;
}

async function fetchCompetitions() {
  const key = `competitions:v7:${COMPETITION_DAYS}`;
  const hit = CACHE.get(key);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.data;

  const today = todayKey();
  const dates = [];
  for (let offset = -COMPETITION_DAYS; offset <= COMPETITION_DAYS; offset++) {
    const day = shiftDate(today, offset);
    if (day) dates.push(day);
  }

  const boards = await pool(dates, 8, (day) => fetchDay(day));

  const seen = new Map();
  for (const board of boards) {
    if (!board) continue;
    for (const region of board.data.regions) {
      for (const section of region.sections) {
        if (section.fifa) continue;
        const name = section.comp || cleanName(section.name);
        if (!name || BLOCKED.test(`${section.country}|${name}`)) continue;
        // A competition split into several stages (Group A, Group B…) keeps
        // one entry that carries every stage id, so its groups are shown
        // together under a single name.
        const dedupe = `${section.country}|${name}`;
        const stageId = `${section.ccd}/${section.scd}/${section.id}`;
        const existing = seen.get(dedupe);
        if (existing) {
          if (!existing.ids.includes(stageId)) existing.ids.push(stageId);
          continue;
        }
        seen.set(dedupe, {
          ids: [stageId],
          name,
          name_ar: arName(section.country, name),
          country: section.country,
          region: section.region,
          kind: kindOf(section.country, name),
        });
      }
    }
  }

  const items = [...seen.values()].map((item) => ({ ...item, id: item.ids.join("+") }));
  const regions = REGIONS.map((region) => {
    const picked = capCountries(
      trimWeak(items.filter((item) => item.region === region.key)).sort((a, b) =>
        compareItems(a, b, region.key)
      ),
      region.key
    );
    const extras = CURATED.filter((item) => item.region === region.key)
      .filter(
        (item) =>
          !picked.some(
            (existing) =>
              existing.id === item.id ||
              (existing.country === item.country && existing.kind === item.kind && item.match.test(existing.name))
          )
      )
      .map((item) => ({
        id: item.id,
        name: item.name,
        name_ar: arName(item.country, item.name),
        country: item.country,
        region: item.region,
        kind: item.kind,
      }));
    // UEFA's club competitions are missing from the calendar feed, so they are
    // always offered first among the European competitions.
    const cups =
      region.key === "europe"
        ? EURO_CUPS.filter((item) => !picked.some((existing) => existing.name === item.name)).map((item) => ({
            id: item.id,
            name: item.name,
            name_ar: item.name_ar,
            country: "Europe",
            region: "europe",
            kind: "league",
          }))
        : [];
    return {
      key: region.key,
      name: region.en,
      name_ar: region.ar,
      items: [...cups, ...picked, ...extras].sort((a, b) => compareItems(a, b, region.key)),
    };
  }).filter((region) => region.items.length > 0);

  const data = { regions, updated_at: new Date().toISOString() };
  CACHE.set(key, { at: Date.now(), ttl: TTL_COMPETITIONS, data });
  return data;
}

async function loadStandings(rawId) {
  const refs = String(rawId || "")
    .split("+")
    .filter(Boolean)
    .map((raw) => {
      const parts = raw.split("/");
      if (parts.length !== 3) throw new Error("Invalid competition");
      const [ccd, scd, sid] = parts.map((part) => part.trim());
      if (!/^[a-z0-9-]+$/i.test(ccd) || !/^[a-z0-9-]+$/i.test(scd) || !/^\d+$/.test(sid)) {
        throw new Error("Invalid competition");
      }
      return { ccd, scd, sid };
    });
  if (refs.length === 0) throw new Error("Invalid competition");

  const key = `standings:v3:${refs.map((ref) => `${ref.ccd}/${ref.scd}/${ref.sid}`).join("+")}`;
  const hit = CACHE.get(key);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.data;

  const payloads = await Promise.all(
    refs.map((ref) =>
      getJson(`${API}/stage/soccer/${ref.ccd}/${ref.scd}/${ref.sid}`).catch(() => null)
    )
  );

  const stages = [];
  const stageIds = new Set();
  for (const payload of payloads) {
    for (const item of payload?.Stages || []) {
      const id = String(item.Sid);
      if (stageIds.has(id)) continue;
      stageIds.add(id);
      stages.push(item);
    }
  }
  if (stages.length === 0) throw new Error("Competition not found");

  const stage = stages.find((item) => String(item.Sid) === refs[0].sid) || stages[0];

  const country = String(stage.Cnm || "");
  const rawName = String(stage.CompN || cleanName(stage.Snm) || "");
  const name = NAME_FIX[`${country}|${rawName}`] || rawName;
  const region = regionOf(country) || "world";
  const meta = { name, ar: arName(country, name), region };

  // A competition runs over several stages (group stage, knockout rounds), so
  // the table is read from every stage that has one: opening a knockout match
  // still shows the group tables of the same competition.
  const tableStages = stages.filter(
    (item) => (item.LeagueTable?.L?.[0]?.Tables || []).length > 0
  );

  const groups = [];
  for (const tableStage of tableStages) {
    const tables = tableStage.LeagueTable?.L?.[0]?.Tables || [];
    const totals = tables.filter((table) => Number(table.LTT) === 1);
    const selected = totals.length > 0 ? totals : tables;
    const stageLabel = String(tableStage.Snm || "").split(":").slice(1).join(":").trim();

    selected.forEach((table, index) => {
      const rows = (table.team || [])
        .map((team) => ({
          id: String(team.Tid || team.Tnm || team.rnk),
          position: toNum(team.rnk) ?? 0,
          name: String(team.Snm || team.Tnm || ""),
          logo: team.Img ? LOGO + team.Img : "",
          played: toNum(team.pld) ?? 0,
          wins: toNum(team.win) ?? 0,
          draws: toNum(team.drw) ?? 0,
          losses: toNum(team.lst) ?? 0,
          diff: toNum(team.gd) ?? 0,
          goals: toNum(team.gf) ?? 0,
          points: toNum(team.pts) ?? 0,
        }))
        // Points first, then goal difference and goals scored.
        .sort(
          (a, b) =>
            b.points - a.points || b.diff - a.diff || b.goals - a.goals || a.name.localeCompare(b.name)
        )
        .map((row, i) => ({ ...row, position: i + 1 }));

      if (rows.length === 0) return;

      const label =
        selected.length > 1
          ? String.fromCharCode(65 + index)
          : tableStages.length > 1
            ? stageLabel || null
            : null;

      groups.push({ key: `${tableStage.Sid}-${index}`, name: label, rows });
    });
  }

  // Every competition carries its results: live first, then the latest
  // finished matches, then the next fixtures. Each row opens its match page.
  const seen = new Set();
  const all = [];
  for (const stageItem of stages) {
    for (const event of stageItem.Events || []) {
      if (!event?.T1?.[0]?.Nm || !event?.T2?.[0]?.Nm) continue;
      const id = String(event.Eid);
      if (seen.has(id)) continue;
      seen.add(id);
      all.push(normalizeEvent(event, meta));
    }
  }
  all.sort(byKickoff);

  const matches = [
    ...all.filter((match) => match.status.type === "live"),
    ...all.filter((match) => match.status.type === "finished").slice(-8).reverse(),
    ...all.filter((match) => match.status.type === "upcoming").slice(0, 4),
  ];

  const data = {
    competition: { name, name_ar: meta.ar, country, region },
    groups,
    legend: [],
    matches,
  };
  CACHE.set(key, { at: Date.now(), ttl: TTL_PAST, data });
  return data;
}

async function findMatch(matchId, date) {
  const today = todayKey();
  const candidates = [date, today, shiftDate(today, -1), shiftDate(today, 1), shiftDate(today, -2), shiftDate(today, 2)];
  const seen = new Set();
  for (const candidate of candidates) {
    if (!candidate || seen.has(candidate)) continue;
    seen.add(candidate);
    try {
      const { index } = await fetchDay(candidate);
      const hit = index.get(String(matchId));
      if (hit) return { ...hit, date: candidate };
    } catch {
      // try the next day
    }
  }
  return null;
}

function playerName(player) {
  return player?.Pn || [player?.Fn, player?.Ln].filter(Boolean).join(" ");
}

function minuteValue(minute) {
  const n = parseInt(String(minute || ""), 10);
  return Number.isFinite(n) ? n : 0;
}

function minuteLabel(item) {
  if (item?.Min === undefined || item?.Min === null) return "";
  return item.MinEx ? `${item.Min}+${item.MinEx}'` : `${item.Min}'`;
}

function collectIncidents(list, out) {
  for (const item of list || []) {
    if (item?.IT !== undefined && item?.IT !== null) out.push(item);
    if (Array.isArray(item?.Incs)) collectIncidents(item.Incs, out);
  }
  return out;
}

function normalizeIncidents(inc) {
  const rows = [];
  const seenGoals = new Set();
  const items = [];
  for (const key of Object.keys(inc?.Incs || {})) collectIncidents(inc.Incs[key], items);
  for (const item of items) {
      const type = Number(item.IT);
      if (!type) continue;
      const side = Number(item.Nm) === 2 ? "away" : "home";
      const minute = minuteLabel(item);
      const player = playerName(item);
      const score = Array.isArray(item.Sc) ? `${item.Sc[0]}-${item.Sc[1]}` : null;
      const isGoal = (type === 36 || type === 37 || type === 38 || type === 39) && item.IR !== "no_goal";
      if (isGoal) {
        const key2 = `${side}|${minute}|${player}|${score}`;
        if (seenGoals.has(key2)) continue;
        seenGoals.add(key2);
        rows.push({ kind: "goal", side, minute, player, assist: null, own_goal: false, penalty: false, score });
      } else if (type === 43) {
        rows.push({ kind: "yellow", side, minute, player, reason: null });
      } else if (type === 44 || type === 45) {
        rows.push({ kind: "red", side, minute, player, reason: null });
      }
  }
  return rows.sort((a, b) => minuteValue(a.minute) - minuteValue(b.minute));
}

function normalizeSubs(lineups) {
  const rows = [];
  for (const key of Object.keys(lineups?.Subs || {})) {
    for (const item of lineups.Subs[key] || []) {
      if (Number(item.IT) !== 5) continue;
      const side = Number(item.Nm) === 2 ? "away" : "home";
      const squad = (lineups.Lu || []).find((team) => Number(team.Tnb) === Number(item.Nm))?.Ps || [];
      const out = squad.find((p) => String(p.Pid) === String(item.IDo));
      rows.push({
        kind: "sub",
        side,
        minute: minuteLabel(item),
        player_in: playerName(item),
        player_out: playerName(out),
      });
    }
  }
  return rows;
}

function buildLineup(team, side) {
  const squad = team?.Ps || [];
  const starters = squad.filter((p) => p.Fp);
  if (starters.length === 0) return null;

  const rows = new Map();
  for (const player of starters) {
    const [row, col] = String(player.Fp).split(":").map((value) => Number(value));
    const rowKey = Number.isFinite(row) ? row : 1;
    if (!rows.has(rowKey)) rows.set(rowKey, []);
    rows.get(rowKey).push({ player, col: Number.isFinite(col) ? col : rows.get(rowKey).length + 1 });
  }

  const rowKeys = [...rows.keys()].sort((a, b) => a - b);
  const players = [];
  rowKeys.forEach((rowKey, rowIndex) => {
    const line = rows.get(rowKey).sort((a, b) => a.col - b.col);
    line.forEach((entry, colIndex) => {
      const yHome = 1 - (rowIndex + 1) / (rowKeys.length + 1);
      players.push({
        name: playerName(entry.player),
        number: entry.player.Snu ?? "",
        x: (colIndex + 1) / (line.length + 1),
        y: side === "home" ? yHome : 1 - yHome,
      });
    });
  });

  return {
    side,
    formation: rowKeys.slice(1).map((key) => rows.get(key).length).join("-") || null,
    coach: null,
    starters: players,
    subs: squad.filter((p) => !p.Fp).map((p) => ({ name: playerName(p), number: p.Snu ?? "" })),
  };
}

function buildMatch(matchId, found, incidents, lineups) {
  const { event, section } = found;
  const state = mapState(event.Eps);
  const played = state === "live" || state === "finished";
  const homeTeam = event.T1?.[0] || {};
  const awayTeam = event.T2?.[0] || {};

  const events = [...normalizeIncidents(incidents), ...normalizeSubs(lineups)].sort(
    (a, b) => minuteValue(a.minute) - minuteValue(b.minute)
  );
  const countRed = (side) => events.filter((e) => e.side === side && e.kind === "red").length;
  const parts = String(section.name || "").split(":");

  return {
    id: String(matchId),
    competition: section.name,
    competition_ar: section.name_ar,
    region: section.region,
    round: parts.length > 1 ? parts.slice(1).join(":").trim() : null,
    kickoff: parseStart(event.Esd),
    venue: null,
    referee: null,
    attendance: null,
    status: {
      type: state,
      label: state === "live" ? String(event.Eps) : state === "finished" ? "FT" : null,
      finished: state === "finished",
      score_str: played ? `${event.Tr1 ?? 0} - ${event.Tr2 ?? 0}` : null,
      home_score: played ? toNum(event.Tr1) : null,
      away_score: played ? toNum(event.Tr2) : null,
      home_red: countRed("home"),
      away_red: countRed("away"),
    },
    home: {
      id: homeTeam.ID ? String(homeTeam.ID) : null,
      name: String(homeTeam.Nm || ""),
      logo: homeTeam.Img ? LOGO + homeTeam.Img : "",
    },
    away: {
      id: awayTeam.ID ? String(awayTeam.ID) : null,
      name: String(awayTeam.Nm || ""),
      logo: awayTeam.Img ? LOGO + awayTeam.Img : "",
    },
    events,
    tv: mergeTv(arabChannels(String(section.country || ""), section.name), tvChannels(event)),
    lineups: {
      home: buildLineup((lineups?.Lu || []).find((t) => String(t.Tnb) === "1"), "home"),
      away: buildLineup((lineups?.Lu || []).find((t) => String(t.Tnb) === "2"), "away"),
    },
  };
}

async function loadMatch(matchId, date) {
  const key = `match:${matchId}`;
  const hit = CACHE.get(key);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.data;

  const found = await findMatch(matchId, date);
  if (!found) throw new Error("Match not found");

  const [incidents, lineups] = await Promise.all([
    getJson(`${API}/incidents/soccer/${matchId}`).catch(() => ({ Incs: {} })),
    getJson(`${API}/lineups/soccer/${matchId}`).catch(() => ({ Lu: [], Subs: {} })),
  ]);

  const data = buildMatch(matchId, found, incidents, lineups);
  CACHE.set(key, { at: Date.now(), ttl: data.status.type === "live" ? TTL_LIVE : TTL_PAST, data });
  if (CACHE.size > 80) CACHE.delete(CACHE.keys().next().value);
  return data;
}

/* --------- Youth tournaments: the main feed carries no U-17 World Cup --------- */

const FIFA_API = "https://api.fifa.com/api/v3";
const FIFA_TTL = 5 * 60_000;
const INFLIGHT = new Map();

const U17 = {
  competitionId: "102",
  seasonId: "292937",
  name: "U-17 World Cup",
  country: "World",
  region: "world",
};

const MENA_TV = new Set([
  "MA", "DZ", "TN", "LY", "EG", "SA", "AE", "QA", "KW", "BH", "OM", "YE",
  "JO", "LB", "IQ", "SY", "SD", "PS",
]);

async function getFifaJson(url) {
  const res = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": UA["User-Agent"] },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Feed responded ${res.status}`);
  return res.json();
}

function fifaText(list) {
  return String((list || [])[0]?.Description || "");
}

function fifaState(item) {
  const status = Number(item?.MatchStatus);
  const home = item?.Home?.Score;
  const away = item?.Away?.Score;
  const scored = home !== null && home !== undefined && away !== null && away !== undefined;
  if (!scored) return "upcoming";
  return status === 0 ? "finished" : "live";
}

function normalizeFifaEvent(item, meta) {
  const state = fifaState(item);
  const played = state !== "upcoming";
  const homeScore = played ? toNum(item.Home?.Score) : null;
  const awayScore = played ? toNum(item.Away?.Score) : null;
  return {
    id: String(item.IdMatch),
    external: true,
    competition: meta.name,
    competition_ar: arName(meta.country, meta.name),
    region: meta.region,
    group: fifaText(item.GroupName) || null,
    kickoff: item.Date ? new Date(item.Date).toISOString() : null,
    home: {
      id: item.Home?.IdTeam ? String(item.Home.IdTeam) : null,
      name: fifaText(item.Home?.TeamName),
      logo: "",
      score: homeScore,
      red: 0,
    },
    away: {
      id: item.Away?.IdTeam ? String(item.Away.IdTeam) : null,
      name: fifaText(item.Away?.TeamName),
      logo: "",
      score: awayScore,
      red: 0,
    },
    status: {
      type: state,
      label: state === "live" ? "LIVE" : null,
      score_str: played ? `${homeScore ?? 0} - ${awayScore ?? 0}` : null,
    },
  };
}

// Group tables are computed from the results, points then goal difference.
function buildFifaGroups(rows) {
  const tables = new Map();

  const touch = (team, group) => {
    if (!tables.has(group)) tables.set(group, new Map());
    const table = tables.get(group);
    const id = String(team?.IdTeam || fifaText(team?.TeamName));
    if (!table.has(id)) {
      table.set(id, {
        id,
        name: fifaText(team?.TeamName),
        logo: "",
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        diff: 0,
        goals: 0,
        against: 0,
        points: 0,
      });
    }
    return table.get(id);
  };

  for (const item of rows) {
    const group = fifaText(item.GroupName);
    if (!/^group/i.test(group)) continue;
    const home = touch(item.Home, group);
    const away = touch(item.Away, group);
    if (fifaState(item) !== "finished") continue;

    const homeGoals = toNum(item.Home?.Score) ?? 0;
    const awayGoals = toNum(item.Away?.Score) ?? 0;
    home.played += 1;
    away.played += 1;
    home.goals += homeGoals;
    home.against += awayGoals;
    away.goals += awayGoals;
    away.against += homeGoals;

    if (homeGoals > awayGoals) {
      home.wins += 1;
      away.losses += 1;
      home.points += 3;
    } else if (homeGoals < awayGoals) {
      away.wins += 1;
      home.losses += 1;
      away.points += 3;
    } else {
      home.draws += 1;
      away.draws += 1;
      home.points += 1;
      away.points += 1;
    }
  };

  return [...tables.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([group, table]) => ({
      key: group,
      name: group.replace(/^group\s*/i, ""),
      rows: [...table.values()]
        .map((row) => ({ ...row, diff: row.goals - row.against }))
        .sort(
          (a, b) =>
            b.points - a.points || b.diff - a.diff || b.goals - a.goals || a.name.localeCompare(b.name)
        )
        .map((row, index) => ({ ...row, position: index + 1 })),
    }))
    .filter((group) => group.rows.length > 0);
}

async function fetchFifaData() {
  const json = await getFifaJson(
    `${FIFA_API}/calendar/matches?idCompetition=${U17.competitionId}&idSeason=${U17.seasonId}&count=500&language=en`
  );
  const rows = (json.Results || []).filter((item) => item?.Home && item?.Away);
  if (rows.length === 0) throw new Error("Competition not found");
  return { rows, matches: rows.map((item) => normalizeFifaEvent(item, U17)).sort(byKickoff) };
}

function loadFifaData() {
  const key = "fifa:u17";
  const hit = CACHE.get(key);
  if (hit && Date.now() - hit.at < hit.ttl) return Promise.resolve(hit.data);
  if (INFLIGHT.has(key)) return INFLIGHT.get(key);

  const pending = fetchFifaData()
    .then((data) => {
      CACHE.set(key, { at: Date.now(), ttl: FIFA_TTL, data });
      INFLIGHT.delete(key);
      return data;
    })
    .catch((error) => {
      INFLIGHT.delete(key);
      throw error;
    });
  INFLIGHT.set(key, pending);
  return pending;
}

async function loadFifaCompetition() {
  const { rows, matches } = await loadFifaData();
  return {
    competition: { name: U17.name, name_ar: arName(U17.country, U17.name), country: U17.country, region: U17.region },
    groups: buildFifaGroups(rows),
    legend: [],
    matches: [
      ...matches.filter((match) => match.status.type === "live"),
      ...matches.filter((match) => match.status.type === "finished").slice(-8).reverse(),
      ...matches.filter((match) => match.status.type === "upcoming").slice(0, 4),
    ],
  };
}

// Channels the feed lists for a broadcast, the local ones first.
function tvChannels(event) {
  const media = event?.Media || {};
  const found = new Map();
  for (const key of Object.keys(media)) {
    for (const item of media[key] || []) {
      if (item?.type !== "TV_CHANNEL" || !item?.eventId) continue;
      const name = String(item.eventId);
      const countries = Array.isArray(item.allowedCountries) ? item.allowedCountries : [];
      const rank = countries.includes("MA") ? 0 : countries.some((code) => MENA_TV.has(code)) ? 1 : 2;
      const seen = found.get(name);
      if (seen === undefined || rank < seen) found.set(name, rank);
    }
  }
  return [...found.entries()]
    .sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([name]) => name);
}

export default async function (req) {
  try {
    const body = await req.json().catch(() => ({}));
    const action = body.action || "board";

    if (action === "match") {
      const matchId = String(body.matchId || "").trim();
      if (!/^\d{3,12}$/.test(matchId)) {
        return Response.json({ error: "Invalid match id" }, { status: 400 });
      }
      return Response.json(await loadMatch(matchId, validDate(body.date)));
    }

    if (action === "competitions") {
      return Response.json(await fetchCompetitions());
    }

    if (action === "standings") {
      const leagueId = String(body.leagueId || body.id || "");
      if (leagueId === "fifa/u17") return Response.json(await loadFifaCompetition());
      if (leagueId.startsWith("uefa/")) return Response.json(await loadEuroCup(leagueId));
      return Response.json(await loadStandings(leagueId));
    }

    const date = validDate(body.date) || todayKey();
    return Response.json(await fetchDay(date).then((payload) => payload.data));
  } catch (error) {
    return Response.json({ error: error.message }, { status: 502 });
  }
}
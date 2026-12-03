// Arab broadcasters per competition. The sports feed only lists the
// international rights holders, so the channels people in the region actually
// tune into are curated here and merged with the feed's own list.

const TV = {
  bein: { en: "beIN Sports", ar: "بي إن سبورت" },
  alkass: { en: "Alkass", ar: "الكأس" },
  ssc: { en: "SSC", ar: "السعودية الرياضية" },
  abuDhabi: { en: "Abu Dhabi Sports", ar: "أبوظبي الرياضية" },
  dubai: { en: "Dubai Sports", ar: "دبي الرياضية" },
  sharjah: { en: "Sharjah Sports", ar: "الشارقة الرياضية" },
  kuwait: { en: "Kuwait Sports", ar: "الكويت الرياضية" },
  bahrain: { en: "Bahrain Sports", ar: "البحرين الرياضية" },
  oman: { en: "Oman Sports", ar: "عُمان الرياضية" },
  iraqia: { en: "Al Iraqiya Sports", ar: "العراقية الرياضية" },
  jordan: { en: "Jordan Sports", ar: "الأردنية الرياضية" },
  libya: { en: "Libya Sports", ar: "الليبية الرياضية" },
  arryadia: { en: "Arryadia", ar: "الرياضية" },
  watania: { en: "El Watania", ar: "الوطنية التونسية" },
  eptv: { en: "EPTV", ar: "الجزائرية" },
  onSport: { en: "ON Sport", ar: "أون سبورت" },
};

// Domestic competitions stay with the national broadcaster.
const BY_COUNTRY = {
  "Saudi Arabia": [TV.ssc],
  "United Arab Emirates": [TV.abuDhabi, TV.dubai, TV.sharjah],
  Qatar: [TV.alkass],
  Morocco: [TV.arryadia],
  Algeria: [TV.eptv],
  Tunisia: [TV.watania],
  Egypt: [TV.onSport],
  Iraq: [TV.iraqia],
  Jordan: [TV.jordan],
  Kuwait: [TV.kuwait],
  Bahrain: [TV.bahrain],
  Oman: [TV.oman],
  Libya: [TV.libya],
};

// Competitions with a pan-Arab rights holder.
const BY_KEY = {
  "Europe|Champions League": [TV.bein],
  "Europe|Europa League": [TV.bein],
  "Europe|Conference League": [TV.bein],
  "Europe|Super Cup": [TV.bein],
  "Europe|Nations League": [TV.bein],
  "Europe|European Championship": [TV.bein],
  "World|World Cup": [TV.bein],
  "World|Club World Cup": [TV.bein],
  "Africa|CAF Champions League": [TV.bein],
  "Africa|CAF Confederation Cup": [TV.bein],
  "Africa|CAF Super Cup": [TV.bein],
  "Asia|AFC Champions League Elite": [TV.bein],
  "Asia|AFC Champions League Two": [TV.bein],
  "Saudi Arabia|Pro League": [TV.ssc],
  "Saudi Arabia|King's Cup": [TV.ssc],
  "Saudi Arabia|Super Cup": [TV.ssc],
  "Qatar|Stars League": [TV.alkass],
  "Qatar|Emir Cup": [TV.alkass],
  "United Arab Emirates|Pro League": [TV.abuDhabi, TV.dubai],
  "United Arab Emirates|President's Cup": [TV.abuDhabi, TV.dubai],
  "Kuwait|Premier League": [TV.kuwait],
  "Morocco|Botola Pro": [TV.arryadia],
  "Morocco|Throne Cup": [TV.arryadia],
  "Algeria|Ligue 1": [TV.eptv],
  "Algeria|Cup": [TV.eptv],
  "Tunisia|Ligue 1": [TV.watania],
  "Tunisia|Cup": [TV.watania],
  "Egypt|Premier League": [TV.onSport],
  "Egypt|Cup": [TV.onSport],
  "Iraq|Iraq Stars League": [TV.iraqia],
  "Jordan|Pro League": [TV.jordan],
  "Libya|Premier League": [TV.libya],
  "Bahrain|Premier League": [TV.bahrain],
  "Oman|Professional League": [TV.oman],
};

// Big events carry a pan-Arab holder even when they are not listed above.
const BIG_EVENT =
  /(champions league|europa league|conference league|nations league|european championship|world cup|club world cup|afcon|cup of nations|asian cup|afc|arab club champions cup|gulf cup|super cup)/i;

const BIG_LEAGUE = /^(premier league|laliga|serie a|bundesliga|ligue 1|primeira liga|eredivisie|s[uü]per lig)\b/i;

const BIG_LEAGUE_COUNTRIES = new Set([
  "England", "Spain", "Italy", "Germany", "France", "Portugal", "Netherlands", "Turkiye",
]);

export function arabChannels(country, name) {
  const exact = BY_KEY[`${country}|${name}`];
  if (exact) return exact;
  const local = BY_COUNTRY[country];
  if (local) return local;
  if (BIG_EVENT.test(name)) return [TV.bein];
  if (BIG_LEAGUE.test(name) && BIG_LEAGUE_COUNTRIES.has(country)) return [TV.bein];
  return [];
}

// Arab broadcasters first, then the feed's own list without repeats.
export function mergeTv(curated, listed) {
  const out = [];
  const keys = [];
  for (const channel of [...curated, ...listed.map((name) => ({ en: name, ar: name }))]) {
    const key = channel.en.toLowerCase();
    if (keys.some((seen) => seen.includes(key) || key.includes(seen))) continue;
    keys.push(key);
    out.push(channel);
  }
  return out.slice(0, 8);
}
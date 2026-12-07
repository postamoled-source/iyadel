// Arab broadcasters per competition. The sports feed only lists international
// rights holders, so the MENA channels people actually tune into are curated
// here, each with the number of its own channel series and a short description.

const BASE = {
  bein: {
    en: "beIN Sports", ar: "بي إن سبورت",
    country: "Qatar", country_ar: "قطر",
    langs: { en: "Arabic · English", ar: "العربية والإنجليزية" },
    about: {
      en: "Qatar-based pan-Arab network, the region's main rights holder for European and international football.",
      ar: "شبكة قطرية عربية، الناقل الرئيسي لكرة القدم الأوروبية والعالمية في المنطقة.",
    },
    events: {
      en: ["Champions League", "Europa League", "World Cup", "CAF and AFC competitions"],
      ar: ["دوري أبطال أوروبا", "الدوري الأوروبي", "كأس العالم", "البطولات الأفريقية والآسيوية"],
    },
  },
  ssc: {
    en: "SSC", ar: "السعودية الرياضية",
    country: "Saudi Arabia", country_ar: "السعودية",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Saudi sports network, rights holder of the Saudi Pro League, the King's Cup and the Saudi Super Cup.",
      ar: "الشبكة الرياضية السعودية، الناقل الرسمي لدوري روشن وكأس الملك وكأس السوبر السعودي.",
    },
    events: {
      en: ["Saudi Pro League", "King's Cup", "Saudi Super Cup"],
      ar: ["دوري روشن السعودي", "كأس الملك", "كأس السوبر السعودي"],
    },
  },
  alkass: {
    en: "Alkass", ar: "الكأس",
    country: "Qatar", country_ar: "قطر",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Qatar's sports channel, covering the domestic league, the Emir Cup and major handball and equestrian events.",
      ar: "القناة الرياضية القطرية، تنقل الدوري المحلي وكأس الأمير وأبرز أحداث كرة اليد والفروسية.",
    },
    events: {
      en: ["Qatar Stars League", "Emir Cup"],
      ar: ["دوري نجوم قطر", "كأس أمير قطر"],
    },
  },
  abuDhabi: {
    en: "Abu Dhabi Sports", ar: "أبوظبي الرياضية",
    country: "United Arab Emirates", country_ar: "الإمارات",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Abu Dhabi's sports network, broadcaster of the UAE Pro League and the President's Cup.",
      ar: "شبكة أبوظبي الرياضية، ناقلة دوري أدنوك للمحترفين وكأس رئيس الدولة.",
    },
    events: {
      en: ["UAE Pro League", "President's Cup"],
      ar: ["دوري أدنوك الإماراتي", "كأس رئيس الدولة"],
    },
  },
  dubai: {
    en: "Dubai Sports", ar: "دبي الرياضية",
    country: "United Arab Emirates", country_ar: "الإمارات",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Dubai's sports channel, covering UAE league matches and international events hosted in the country.",
      ar: "قناة دبي الرياضية، تنقل مباريات الدوري الإماراتي والبطولات الدولية المستضافة.",
    },
    events: {
      en: ["UAE Pro League", "International events"],
      ar: ["الدوري الإماراتي", "البطولات الدولية"],
    },
  },
  sharjah: {
    en: "Sharjah Sports", ar: "الشارقة الرياضية",
    country: "United Arab Emirates", country_ar: "الإمارات",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Sharjah's sports channel, focused on local competitions and the emirate's clubs.",
      ar: "قناة الشارقة الرياضية، تركز على المسابقات المحلية وأندية الإمارة.",
    },
    events: { en: ["Local competitions"], ar: ["المسابقات المحلية"] },
  },
  kuwait: {
    en: "Kuwait Sports", ar: "الكويت الرياضية",
    country: "Kuwait", country_ar: "الكويت",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Kuwait's sports channel, broadcaster of the Kuwaiti Premier League and the local cups.",
      ar: "القناة الرياضية الكويتية، ناقلة الدوري الكويتي الممتاز والكؤوس المحلية.",
    },
    events: {
      en: ["Kuwaiti Premier League", "Local cups"],
      ar: ["الدوري الكويتي", "الكؤوس المحلية"],
    },
  },
  bahrain: {
    en: "Bahrain Sports", ar: "البحرين الرياضية",
    country: "Bahrain", country_ar: "البحرين",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Bahrain's sports channel, covering the Bahraini league and local competitions.",
      ar: "القناة الرياضية البحرينية، تنقل الدوري البحريني والمسابقات المحلية.",
    },
    events: { en: ["Bahraini Premier League"], ar: ["الدوري البحريني"] },
  },
  oman: {
    en: "Oman Sports", ar: "عُمان الرياضية",
    country: "Oman", country_ar: "عُمان",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Oman's sports channel, covering the Omani league and national team matches.",
      ar: "القناة الرياضية العُمانية، تنقل الدوري العماني ومباريات المنتخب.",
    },
    events: { en: ["Omani Professional League"], ar: ["الدوري العماني"] },
  },
  iraqia: {
    en: "Al Iraqiya Sports", ar: "العراقية الرياضية",
    country: "Iraq", country_ar: "العراق",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Iraq's state sports channel, broadcaster of the Iraqi Stars League.",
      ar: "القناة الرياضية العراقية الرسمية، ناقلة دوري نجوم العراق.",
    },
    events: { en: ["Iraqi Stars League"], ar: ["دوري نجوم العراق"] },
  },
  jordan: {
    en: "Jordan Sports", ar: "الأردنية الرياضية",
    country: "Jordan", country_ar: "الأردن",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Jordan's sports channel, covering the Jordanian league and the national team.",
      ar: "القناة الرياضية الأردنية، تنقل الدوري الأردني ومباريات المنتخب.",
    },
    events: { en: ["Jordanian Pro League"], ar: ["الدوري الأردني"] },
  },
  libya: {
    en: "Libya Sports", ar: "الليبية الرياضية",
    country: "Libya", country_ar: "ليبيا",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Libya's sports channel, covering the Libyan Premier League.",
      ar: "القناة الرياضية الليبية، تنقل الدوري الليبي الممتاز.",
    },
    events: { en: ["Libyan Premier League"], ar: ["الدوري الليبي"] },
  },
  arryadia: {
    en: "Arryadia", ar: "الرياضية",
    country: "Morocco", country_ar: "المغرب",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Morocco's national sports channel, rights holder of the Botola Pro and the Throne Cup.",
      ar: "القناة الرياضية الوطنية المغربية، الناقل الرسمي للبطولة الاحترافية وكأس العرش.",
    },
    events: {
      en: ["Botola Pro", "Throne Cup"],
      ar: ["البطولة الاحترافية", "كأس العرش"],
    },
  },
  watania: {
    en: "El Watania", ar: "الوطنية التونسية",
    country: "Tunisia", country_ar: "تونس",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Tunisia's national broadcaster, covering the Tunisian league and the national team.",
      ar: "التلفزة التونسية الوطنية، تنقل الدوري التونسي ومباريات المنتخب.",
    },
    events: { en: ["Tunisian Ligue 1"], ar: ["الدوري التونسي"] },
  },
  eptv: {
    en: "EPTV", ar: "الجزائرية",
    country: "Algeria", country_ar: "الجزائر",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Algeria's public broadcaster, covering the Algerian league and the national team.",
      ar: "التلفزيون الجزائري العمومي، ينقل الدوري الجزائري ومباريات المنتخب.",
    },
    events: {
      en: ["Algerian Ligue 1", "Algerian Cup"],
      ar: ["الدوري الجزائري", "كأس الجزائر"],
    },
  },
  onSport: {
    en: "ON Sport", ar: "أون سبورت",
    country: "Egypt", country_ar: "مصر",
    langs: { en: "Arabic", ar: "العربية" },
    about: {
      en: "Egyptian sports network, broadcaster of the Egyptian Premier League and the local cups.",
      ar: "شبكة رياضية مصرية، ناقلة الدوري المصري الممتاز والكؤوس المحلية.",
    },
    events: {
      en: ["Egyptian Premier League", "Egypt Cup"],
      ar: ["الدوري المصري", "كأس مصر"],
    },
  },
};

// Channels that run a numbered series of their own.
const BY_COUNTRY = {
  "Saudi Arabia": [["ssc", 1]],
  "United Arab Emirates": [["abuDhabi", 1], ["dubai", 1], ["sharjah"]],
  Qatar: [["alkass", 1]],
  Morocco: [["arryadia"]],
  Algeria: [["eptv"]],
  Tunisia: [["watania"]],
  Egypt: [["onSport", 1]],
  Iraq: [["iraqia"]],
  Jordan: [["jordan"]],
  Kuwait: [["kuwait", 1]],
  Bahrain: [["bahrain"]],
  Oman: [["oman"]],
  Libya: [["libya"]],
};

// Competitions with a pan-Arab or national rights holder.
const BY_KEY = {
  "Europe|Champions League": [["bein", 1]],
  "Europe|Europa League": [["bein", 2]],
  "Europe|Conference League": [["bein", 3]],
  "Europe|Super Cup": [["bein", 1]],
  "Europe|Nations League": [["bein", 1]],
  "Europe|European Championship": [["bein", 2]],
  "World|World Cup": [["bein", 1]],
  "World|Club World Cup": [["bein", 2]],
  "Africa|CAF Champions League": [["bein", 4]],
  "Africa|CAF Confederation Cup": [["bein", 5]],
  "Africa|CAF Super Cup": [["bein", 4]],
  "Asia|AFC Champions League Elite": [["bein", 3]],
  "Asia|AFC Champions League Two": [["bein", 4]],
  "Saudi Arabia|Pro League": [["ssc", 1]],
  "Saudi Arabia|Saudi Professional League": [["ssc", 1]],
  "Saudi Arabia|King's Cup": [["ssc", 2]],
  "Saudi Arabia|Super Cup": [["ssc", 2]],
  "Qatar|Stars League": [["alkass", 1]],
  "Qatar|Qatar Stars League": [["alkass", 1]],
  "Qatar|Emir Cup": [["alkass", 2]],
  "United Arab Emirates|Pro League": [["abuDhabi", 1], ["dubai", 1]],
  "United Arab Emirates|President's Cup": [["abuDhabi", 1], ["dubai", 2]],
  "Kuwait|Premier League": [["kuwait", 1]],
  "Morocco|Botola Pro": [["arryadia"]],
  "Morocco|Throne Cup": [["arryadia"]],
  "Algeria|Ligue 1": [["eptv"]],
  "Algeria|Cup": [["eptv"]],
  "Tunisia|Ligue 1": [["watania"]],
  "Tunisia|Ligue I": [["watania"]],
  "Tunisia|Cup": [["watania"]],
  "Egypt|Premier League": [["onSport", 1]],
  "Egypt|Cup": [["onSport", 2]],
  "Iraq|Iraq Stars League": [["iraqia"]],
  "Iraq|Iraqi League": [["iraqia"]],
  "Jordan|Pro League": [["jordan"]],
  "Jordan|Jordanian League": [["jordan"]],
  "Libya|Premier League": [["libya"]],
  "Bahrain|Premier League": [["bahrain"]],
  "Oman|Professional League": [["oman"]],
};

// Big events carry a pan-Arab holder even when they are not listed above.
const BIG_EVENT =
  /(champions league|europa league|conference league|nations league|european championship|world cup|club world cup|afcon|cup of nations|asian cup|afc|arab club champions cup|gulf cup|super cup)/i;

const BIG_LEAGUE = /^(premier league|laliga|serie a|bundesliga|ligue 1|primeira liga|eredivisie|s[uü]per lig)\b/i;

const BIG_LEAGUE_COUNTRIES = new Set([
  "England", "Spain", "Italy", "Germany", "France", "Portugal", "Netherlands", "Turkiye",
]);

function pick(key, num) {
  const base = BASE[key];
  if (!base) return null;
  const suffix = (value) => (num ? `${value} ${num}` : value);
  return {
    en: suffix(base.en),
    ar: suffix(base.ar),
    num: num || null,
    key,
    country: base.country,
    country_ar: base.country_ar,
    langs: base.langs,
    about: base.about,
    events: base.events,
  };
}

function build(list) {
  return list.map(([key, num]) => pick(key, num)).filter(Boolean);
}

export function arabChannels(country, name) {
  const exact = BY_KEY[`${country}|${name}`];
  if (exact) return build(exact);
  const local = BY_COUNTRY[country];
  if (local) return build(local);
  if (BIG_EVENT.test(name)) return build([["bein", 1]]);
  if (BIG_LEAGUE.test(name) && BIG_LEAGUE_COUNTRIES.has(country)) return build([["bein", 1]]);
  return [];
}

// Arab broadcasters first, then the feed's own list without repeats.
export function mergeTv(curated, listed) {
  const out = [];
  const keys = [];
  const push = (channel) => {
    const key = channel.en.toLowerCase();
    if (keys.some((seen) => seen.includes(key) || key.includes(seen))) return;
    keys.push(key);
    out.push(channel);
  };
  for (const channel of curated) push(channel);
  for (const name of listed) push({ en: name, ar: name, external: true });
  return out.slice(0, 8);
}
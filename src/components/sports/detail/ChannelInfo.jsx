import { Globe2, Languages, Trophy } from "lucide-react";

const TEXT = {
  en: { country: "Country", langs: "Languages", events: "Known for" },
  ar: { country: "الدولة", langs: "اللغة", events: "أبرز ما تنقله" },
};

function pick(value, lang) {
  if (!value) return null;
  if (typeof value === "string") return value;
  return (lang === "ar" ? value.ar : value.en) || value.en || value.ar || null;
}

export default function ChannelInfo({ channel, lang }) {
  const t = TEXT[lang] || TEXT.en;
  const events = pick(channel.events, lang);

  return (
    <div className="mt-2.5 rounded-xl border border-[#EDE9FE] bg-[#F9F8FF] p-2.5 dark:border-[#4B3F8A] dark:bg-[#252153]">
      <p dir="auto" className="text-[11.5px] font-bold text-[#111827] dark:text-[#F8FAFC]">
        {pick({ en: channel.en, ar: channel.ar }, lang)}
      </p>
      <p dir="auto" className="mt-1 text-[10.5px] leading-relaxed text-[#4B5563] dark:text-[#C7C5E0]">
        {pick(channel.about, lang)}
      </p>
      <div className="mt-2 space-y-1 text-[10px] text-[#6B7280] dark:text-[#A8A6C4]">
        <p className="flex items-center gap-1.5">
          <Globe2 className="h-3 w-3 shrink-0" />
          <span className="font-semibold">{t.country}:</span>
          <span dir="auto">{pick({ en: channel.country, ar: channel.country_ar }, lang)}</span>
        </p>
        <p className="flex items-center gap-1.5">
          <Languages className="h-3 w-3 shrink-0" />
          <span className="font-semibold">{t.langs}:</span>
          <span dir="auto">{pick(channel.langs, lang)}</span>
        </p>
        {Array.isArray(events) && events.length > 0 && (
          <p className="flex items-start gap-1.5">
            <Trophy className="mt-[1px] h-3 w-3 shrink-0" />
            <span className="font-semibold">{t.events}:</span>
            <span dir="auto">{events.join(" · ")}</span>
          </p>
        )}
      </div>
    </div>
  );
}
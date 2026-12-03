import { Tv } from "lucide-react";

const TEXT = {
  en: { title: "Where to watch" },
  ar: { title: "القنوات الناقلة" },
};

function labelOf(channel, lang) {
  if (typeof channel === "string") return channel;
  if (lang === "ar") return channel.ar || channel.en;
  return channel.en || channel.ar;
}

export default function TvChannels({ channels, lang }) {
  if (!channels || channels.length === 0) return null;
  const t = TEXT[lang] || TEXT.en;

  return (
    <section className="rounded-2xl border border-[#F3F4F6] bg-white p-3 dark:border-[#4B3F8A] dark:bg-[#2D2A5A]">
      <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[#9CA3AF]">
        <Tv className="h-3.5 w-3.5" />
        {t.title}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {channels.map((channel, index) => (
          <span
            key={`${typeof channel === "string" ? channel : channel.en}-${index}`}
            dir="auto"
            className="rounded-lg bg-[#F5F3FF] px-2 py-1 text-[10.5px] font-semibold text-[#6D28D9] dark:bg-[#3B3670] dark:text-[#C4B5FD]"
          >
            {labelOf(channel, lang)}
          </span>
        ))}
      </div>
    </section>
  );
}
import { useState } from "react";
import { Tv } from "lucide-react";
import ChannelInfo from "./ChannelInfo";

const TEXT = {
  en: { title: "Where to watch", hint: "Tap a channel for its number and details" },
  ar: { title: "القنوات الناقلة", hint: "اضغط على القناة لعرض رقمها ومعلوماتها" },
};

function labelOf(channel, lang) {
  if (typeof channel === "string") return channel;
  if (lang === "ar") return channel.ar || channel.en;
  return channel.en || channel.ar;
}

export default function TvChannels({ channels, lang }) {
  const [active, setActive] = useState(null);
  if (!channels || channels.length === 0) return null;

  const t = TEXT[lang] || TEXT.en;
  const clickable = channels.some((channel) => typeof channel !== "string" && !channel.external);
  const info = channels[active];

  return (
    <section className="rounded-2xl border border-[#F3F4F6] bg-white p-3 dark:border-[#4B3F8A] dark:bg-[#2D2A5A]">
      <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[#9CA3AF]">
        <Tv className="h-3.5 w-3.5" />
        {t.title}
      </p>

      <div className="flex flex-wrap gap-1.5">
        {channels.map((channel, index) => {
          const open = index === active;
          const canOpen = typeof channel !== "string" && !channel.external;
          const className = `rounded-lg px-2 py-1 text-[10.5px] font-semibold transition-colors ${
            open
              ? "bg-[#6D28D9] text-white"
              : "bg-[#F5F3FF] text-[#6D28D9] dark:bg-[#3B3670] dark:text-[#C4B5FD]"
          } ${canOpen ? "cursor-pointer" : ""}`;
          const label = labelOf(channel, lang);

          return canOpen ? (
            <button
              key={`${channel.en}-${index}`}
              type="button"
              dir="auto"
              onClick={() => setActive(open ? null : index)}
              className={className}
            >
              {label}
            </button>
          ) : (
            <span key={`${label}-${index}`} dir="auto" className={className}>
              {label}
            </span>
          );
        })}
      </div>

      {clickable && <p className="mt-1.5 text-[9.5px] text-[#9CA3AF] dark:text-[#8B8AB0]">{t.hint}</p>}

      {info && <ChannelInfo channel={info} lang={lang} />}
    </section>
  );
}
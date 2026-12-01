import MatchRow from "./MatchRow";
import { CheckCircle2 } from "lucide-react";

const TEXT = {
  en: { title: "Latest results", sub: "Just finished" },
  ar: { title: "أحدث النتائج", sub: "انتهت للتو" },
};

export default function RecentResults({ matches, lang }) {
  if (!matches || matches.length === 0) return null;
  const t = TEXT[lang] || TEXT.en;

  return (
    <section className="overflow-hidden rounded-2xl border border-[#F3F4F6] bg-white shadow-[0_4px_12px_rgba(109,40,217,0.08)] dark:border-[#4B3F8A] dark:bg-[#2D2A5A]">
      <header className="flex items-center gap-1.5 border-b border-[#F3F4F6] bg-[#FAFAFF] px-3 py-2 dark:border-[#4B3F8A] dark:bg-[#252153]">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#059669]" />
        <h2 className="text-[11px] font-bold text-[#111827] dark:text-[#FEF3C7]">{t.title}</h2>
        <span className="text-[10px] font-bold text-[#9CA3AF]">{matches.length}</span>
        <span className="ms-auto text-[9px] font-semibold text-[#9CA3AF] dark:text-[#8B8AB0]">{t.sub}</span>
      </header>
      <div className="divide-y divide-[#F3F4F6] dark:divide-[#4B3F8A]">
        {matches.map((match) => (
          <MatchRow key={match.id} match={match} lang={lang} />
        ))}
      </div>
    </section>
  );
}
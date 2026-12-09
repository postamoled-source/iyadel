import { Trophy } from "lucide-react";
import { Image } from "@/components/ui/image";

const TEXT = {
  en: { title: "Top scorers", goals: "goals", pens: "pens" },
  ar: { title: "الهدافون", goals: "هدف", pens: "ركلات" },
};

export default function ScorersTable({ scorers, lang }) {
  const t = TEXT[lang] || TEXT.en;
  if (!scorers || scorers.length === 0) return null;

  return (
    <section className="overflow-hidden rounded-2xl border border-[#F3F4F6] bg-white shadow-[0_4px_12px_rgba(109,40,217,0.08)] dark:border-[#4B3F8A] dark:bg-[#2D2A5A]">
      <header className="flex items-center gap-1.5 border-b border-[#F3F4F6] bg-[#FAFAFF] px-3 py-2 dark:border-[#4B3F8A] dark:bg-[#252153]">
        <Trophy className="h-3.5 w-3.5 text-[#F59E0B]" />
        <h3 className="text-[12px] font-bold text-[#111827] dark:text-[#FEF3C7]">{t.title}</h3>
      </header>

      <ul className="divide-y divide-[#F3F4F6] dark:divide-[#4B3F8A]">
        {scorers.map((player) => (
          <li key={player.id} className="flex items-center gap-2 px-3 py-1.5">
            <span className="w-4 shrink-0 text-center text-[10px] font-bold tabular-nums text-[#9CA3AF]">
              {player.position}
            </span>

            {player.logo ? (
              <Image
                src={player.logo}
                alt={player.name}
                fittingType="fill"
                className="h-7 w-7 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="h-7 w-7 shrink-0 rounded-full bg-[#E5E7EB] dark:bg-[#3B3670]" />
            )}

            <div className="min-w-0 flex-1">
              <p dir="auto" className="truncate text-[12px] font-semibold text-[#111827] dark:text-[#F8FAFC]">
                {player.name}
              </p>
              {player.team && (
                <p dir="auto" className="truncate text-[9.5px] text-[#6B7280] dark:text-[#A8A6C4]">
                  {player.team}
                </p>
              )}
            </div>

            {player.penalties > 0 && (
              <span className="shrink-0 text-[9px] font-semibold text-[#9CA3AF]">
                {player.penalties} {t.pens}
              </span>
            )}

            <span className="flex shrink-0 items-baseline gap-1">
              <span className="text-[13px] font-black tabular-nums text-[#6D28D9] dark:text-[#C4B5FD]">
                {player.goals}
              </span>
              <span className="text-[9px] font-semibold text-[#9CA3AF]">{t.goals}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
import { useMemo, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronDown, Trophy } from "lucide-react";

const KIND_LABELS = {
  en: { league: "Leagues", cup: "Cups", national: "National teams" },
  ar: { league: "الدوريات", cup: "الكؤوس", national: "المنتخبات" },
};
const KIND_ORDER = ["league", "cup", "national"];

const TRIGGER =
  "flex w-full items-center gap-2 rounded-2xl border border-[#F3F4F6] bg-white px-3 py-3 text-start text-[12px] font-bold text-[#111827] shadow-[0_4px_12px_rgba(109,40,217,0.08)] dark:border-[#4B3F8A] dark:bg-[#2D2A5A] dark:text-[#FEF3C7]";

// Groups every competition by continent, then into leagues, cups and
// national-team competitions.
function buildSections(regions, lang) {
  const label = (item) => (lang === "ar" ? item.name_ar || item.name : item.name);
  const counts = {};
  for (const region of regions) {
    for (const item of region.items) counts[label(item)] = (counts[label(item)] || 0) + 1;
  }

  return regions
    .map((region) => ({
      key: region.key,
      label: lang === "ar" ? region.name_ar : region.name,
      groups: KIND_ORDER.map((kind) => ({
        kind,
        label: (KIND_LABELS[lang] || KIND_LABELS.en)[kind],
        items: region.items
          .filter((item) => (item.kind || "league") === kind)
          .map((item) => ({
            value: String(item.id),
            // Repeated names (Premier League, Cup, ...) carry their country.
            label:
              counts[label(item)] > 1 && item.country
                ? `${label(item)} · ${item.country}`
                : label(item),
          })),
      })).filter((group) => group.items.length > 0),
    }))
    .filter((section) => section.groups.length > 0);
}

function OptionList({ sections, value, onPick }) {
  return (
    <div className="space-y-3">
      {sections.map((section) => (
        <div key={section.key} className="space-y-1">
          <p className="sticky top-0 z-10 bg-white px-2 py-1 text-[10px] font-black uppercase tracking-wide text-[#6D28D9] dark:bg-[#2D2A5A] dark:text-[#C4B5FD]">
            {section.label}
          </p>
          {section.groups.map((group) => (
            <div key={group.kind} className="space-y-0.5">
              <p className="px-2 pt-1 text-[9px] font-bold uppercase tracking-wide text-[#9CA3AF]">
                {group.label}
              </p>
              {group.items.map((item) => {
                const active = item.value === String(value);
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => onPick(item.value)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2.5 text-start text-[12px] transition-colors ${
                      active
                        ? "bg-[#6D28D9]/10 font-bold text-[#6D28D9] dark:text-[#C4B5FD]"
                        : "font-semibold text-[#111827] hover:bg-[#F5F3FF] dark:text-[#F8FAFC] dark:hover:bg-[#332F63]"
                    }`}
                  >
                    <span dir="auto" className="truncate">
                      {item.label}
                    </span>
                    {active && <Check className="h-4 w-4 shrink-0 text-[#6D28D9] dark:text-[#C4B5FD]" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function CompetitionPicker({ regions, value, onChange, lang, placeholder }) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const sections = useMemo(() => buildSections(regions, lang), [regions, lang]);

  const selected = sections
    .flatMap((section) => section.groups.flatMap((group) => group.items))
    .find((item) => item.value === String(value));

  const title = placeholder || "";

  const trigger = (
    <button type="button" className={TRIGGER}>
      <Trophy className="h-4 w-4 shrink-0 text-[#6D28D9] dark:text-[#C4B5FD]" />
      <span dir="auto" className="flex-1 truncate text-start">
        {selected?.label || title}
      </span>
      <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
    </button>
  );

  const pick = (next) => {
    onChange(next);
    setOpen(false);
  };

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>{trigger}</DrawerTrigger>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader className="pb-1 text-center">
            <DrawerTitle className="text-base font-semibold">{title}</DrawerTitle>
          </DrawerHeader>
          <div className="max-h-[68vh] overflow-y-auto px-2 pb-6">
            <OptionList sections={sections} value={value} onPick={pick} />
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="start" className="max-h-[70vh] w-[340px] overflow-y-auto p-2">
        <OptionList sections={sections} value={value} onPick={pick} />
      </PopoverContent>
    </Popover>
  );
}
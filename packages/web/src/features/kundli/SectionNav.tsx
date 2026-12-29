import { useState } from "react";
import {
  LuArrowLeft,
  LuArrowRight,
  LuBriefcase,
  LuChevronDown,
  LuCompass,
  LuGraduationCap,
  LuHeart,
  LuHeartPulse,
  LuHouse,
  LuOrbit,
  LuScrollText,
  LuSparkles,
} from "react-icons/lu";
import { Sheet } from "../../components/Sheet.tsx";
import { NAV_GROUPS, TAB_LABELS, adjacentTabs, type KundliTabId } from "./navigation.ts";

export const TAB_ICONS: Record<KundliTabId, typeof LuBriefcase> = {
  about: LuSparkles,
  family: LuHeart,
  challenges: LuCompass,
  career: LuBriefcase,
  home: LuHouse,
  health: LuHeartPulse,
  education: LuGraduationCap,
  horoscope: LuOrbit,
  technical: LuScrollText,
};

type SectionNavProps = {
  value: KundliTabId;
  counts: Partial<Record<KundliTabId, number>>;
  onChange: (tab: KundliTabId) => void;
};

function NavList({ value, counts, onChange }: SectionNavProps) {
  return (
    <nav aria-label="Reading sections" className="grid gap-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-2 px-3 text-[0.7rem] font-medium uppercase tracking-[0.18em] text-secondary-fg">{group.label}</p>
          <ul className="grid gap-0.5">
            {group.tabs.map((tab) => {
              const Icon = TAB_ICONS[tab];
              const active = tab === value;
              return (
                <li key={tab}>
                  <button
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => onChange(tab)}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                      active ? "bg-primary-bg font-medium text-primary-fg" : "text-body-fg hover:bg-secondary-bg hover:text-primary-text"
                    }`}
                  >
                    <Icon aria-hidden className={`shrink-0 text-base ${active ? "text-accent-soft" : "text-accent-text"}`} />
                    <span className="flex-1">{TAB_LABELS[tab]}</span>
                    {counts[tab] ? (
                      <span aria-label={`${counts[tab]} answers`} className={`text-xs ${active ? "text-accent-soft" : "text-secondary-fg"}`}>
                        {counts[tab]}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function SectionNav(props: SectionNavProps) {
  const [open, setOpen] = useState(false);
  const Icon = TAB_ICONS[props.value];
  return (
    <>
      <aside className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] self-start overflow-y-auto rounded-[1.35rem] border border-secondary-border/80 bg-surface-bg/90 p-3 lg:block">
        <NavList {...props} />
      </aside>
      <div className="sticky top-16 z-20 -mx-4 border-b border-secondary-border/70 bg-page-bg/95 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 lg:hidden">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`Section: ${TAB_LABELS[props.value]}. Change section`}
          onClick={() => setOpen(true)}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-secondary-border bg-surface-bg px-4 py-2.5 text-sm font-medium text-primary-text"
        >
          <Icon aria-hidden className="text-accent-text" />
          <span className="flex-1 text-left">{TAB_LABELS[props.value]}</span>
          <span className="text-xs font-normal text-secondary-fg">Sections</span>
          <LuChevronDown aria-hidden />
        </button>
        <Sheet open={open} onClose={() => setOpen(false)} title="Sections">
          <NavList
            {...props}
            onChange={(tab) => {
              setOpen(false);
              props.onChange(tab);
            }}
          />
        </Sheet>
      </div>
    </>
  );
}

export function SectionPager({ value, onChange }: { value: KundliTabId; onChange: (tab: KundliTabId) => void }) {
  const { previous, next } = adjacentTabs(value);
  const item = "flex cursor-pointer items-center gap-3 rounded-2xl border border-secondary-border/80 bg-surface-bg px-4 py-3 transition hover:border-accent";
  return (
    <div className="grid grid-cols-2 gap-3">
      {previous ? (
        <button type="button" className={`${item} text-left`} onClick={() => onChange(previous)}>
          <LuArrowLeft aria-hidden className="shrink-0 text-accent-text" />
          <span>
            <span className="block text-xs text-secondary-fg">Previous</span>
            <span className="text-sm font-medium text-primary-text">{TAB_LABELS[previous]}</span>
          </span>
        </button>
      ) : (
        <span />
      )}
      {next ? (
        <button type="button" className={`${item} justify-end text-right`} onClick={() => onChange(next)}>
          <span>
            <span className="block text-xs text-secondary-fg">Next</span>
            <span className="text-sm font-medium text-primary-text">{TAB_LABELS[next]}</span>
          </span>
          <LuArrowRight aria-hidden className="shrink-0 text-accent-text" />
        </button>
      ) : null}
    </div>
  );
}

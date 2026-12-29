import { useEffect, useRef, type ReactNode } from "react";

type TabItem<T extends string> = {
  id: T;
  label: string;
  icon?: ReactNode;
};

type TabsProps<T extends string> = {
  tabs: Array<TabItem<T>>;
  value: T;
  onChange: (value: T) => void;
  sticky?: boolean;
};

export function Tabs<T extends string>({ tabs, value, onChange, sticky = true }: TabsProps<T>) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = bar.current;
    const active = container?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!container || !active || container.scrollWidth <= container.clientWidth) return;
    container.scrollTo({ left: active.offsetLeft - (container.clientWidth - active.offsetWidth) / 2, behavior: "smooth" });
  }, [value]);

  return (
    <nav className={`min-w-0 ${sticky ? "sticky top-[4.6rem] z-20 border-b border-secondary-border/80 bg-transparent py-3" : ""}`}>
      <div
        ref={bar}
        className="relative flex w-full min-w-0 gap-2 overflow-x-auto pb-1 [scrollbar-width:none] md:flex-wrap md:justify-center md:overflow-visible [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((tab) => {
          const active = tab.id === value;
          return (
            <button
              key={tab.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onChange(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition ${
                active ? "border-transparent bg-primary-bg text-primary-fg" : "border-accent-soft text-secondary-fg hover:bg-secondary-bg hover:text-primary-text"
              }`}
            >
              {tab.icon ? <span className="text-base leading-none">{tab.icon}</span> : null}
              {tab.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

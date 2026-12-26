import type { ReactNode } from "react";

type TabItem<T extends string> = {
  id: T;
  label: string;
  icon?: ReactNode;
};

type TabsProps<T extends string> = {
  tabs: Array<TabItem<T>>;
  value: T;
  onChange: (value: T) => void;
};

export function Tabs<T extends string>({ tabs, value, onChange }: TabsProps<T>) {
  return (
    <div className="sticky top-[4.6rem] z-20 -mx-4 min-w-0 border-b border-secondary-border/80 px-4 py-3 bg-transparent sm:-mx-6 sm:px-6">
      <div className="flex min-w-0 w-full justify-start gap-2 overflow-x-auto pb-1 md:justify-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((tab) => {
          const active = tab.id === value;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                active ? "bg-primary-bg text-primary-fg" : "text-secondary-fg hover:bg-secondary-bg hover:text-primary-text"
              }`}
            >
              {tab.icon ? <span className="text-base leading-none">{tab.icon}</span> : null}
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

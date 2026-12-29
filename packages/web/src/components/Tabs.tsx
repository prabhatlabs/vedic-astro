type TabsProps<T extends string> = {
  tabs: Array<{ id: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
};

export function Tabs<T extends string>({ tabs, value, onChange }: TabsProps<T>) {
  return (
    <div className="flex min-w-0 gap-6 overflow-x-auto border-b border-secondary-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => onChange(tab.id)}
            className={`shrink-0 cursor-pointer whitespace-nowrap border-b-2 pb-3 pt-1 text-sm font-medium transition focus-visible:-outline-offset-2 ${
              active ? "border-primary-bg text-primary-text" : "border-transparent text-secondary-fg hover:text-primary-text"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

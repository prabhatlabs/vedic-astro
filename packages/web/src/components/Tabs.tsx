type TabItem<T extends string> = {
  id: T;
  label: string;
};

type TabsProps<T extends string> = {
  tabs: Array<TabItem<T>>;
  value: T;
  onChange: (value: T) => void;
};

export function Tabs<T extends string>({ tabs, value, onChange }: TabsProps<T>) {
  return (
    <div className="flex flex-wrap justify-center gap-2 border-b border-line pb-3">
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              active
                ? "bg-ivory-deep text-maroon ring-1 ring-gold"
                : "text-muted hover:bg-ivory-deep hover:text-maroon"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

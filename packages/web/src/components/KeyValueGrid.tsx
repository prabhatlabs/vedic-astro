import type { ReactNode } from "react";

type Item = {
  label: string;
  value: string;
  icon?: ReactNode;
};

type KeyValueGridProps = {
  items: Item[];
  columns?: 2 | 3;
};

export function KeyValueGrid({ items, columns = 2 }: KeyValueGridProps) {
  return (
    <dl
      className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${columns === 3 ? "lg:grid-cols-3" : ""}`}
    >
      {items.map((item, index) => (
        <div key={`${item.label}-${index}`} className="rounded-xl border border-secondary-border/80 bg-surface-alt-bg/70 px-3 py-2.5">
          <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-secondary-fg">
            {item.icon ? <span className="text-accent-text">{item.icon}</span> : null}
            {item.label}
          </dt>
          <dd className="mt-1 text-sm font-medium text-body-fg">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

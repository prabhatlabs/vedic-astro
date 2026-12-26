import type { ReactNode } from "react";

type Item = {
  label: string;
  value: string;
  icon?: ReactNode;
};

type KeyValueGridProps = {
  items: Item[];
};

export function KeyValueGrid({ items }: KeyValueGridProps) {
  return (
    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl border border-line bg-[#fffdf7] px-3 py-2.5">
          <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
            {item.icon ? <span className="text-saffron-deep">{item.icon}</span> : null}
            {item.label}
          </dt>
          <dd className="mt-1 text-sm font-medium text-ink">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

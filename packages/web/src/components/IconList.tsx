import type { ReactNode } from "react";

type IconListItem = {
  icon: ReactNode;
  content: ReactNode;
};

type IconListProps = {
  items: IconListItem[];
  className?: string;
};

export function IconList({ items, className = "" }: IconListProps) {
  return (
    <ul className={`grid gap-4 text-sm leading-6 text-secondary-fg ${className}`}>
      {items.map((item, index) => (
        <li key={index} className="flex gap-3">
          <span className="mt-1 shrink-0 text-accent-text">{item.icon}</span>
          {item.content}
        </li>
      ))}
    </ul>
  );
}

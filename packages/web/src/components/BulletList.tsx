import type { ReactNode } from "react";
import { List } from "./List.tsx";

type BulletListProps = {
  items: ReactNode[];
  gap?: "xs" | "sm" | "md";
  className?: string;
};

export function BulletList({ items, gap = "sm", className = "" }: BulletListProps) {
  return (
    <List gap={gap} className={className}>
      {items.map((item, index) => (
        <li key={index}>• {item}</li>
      ))}
    </List>
  );
}

import type { ReactNode } from "react";

type ListGap = "xs" | "sm" | "md";

const GAP_CLASS: Record<ListGap, string> = {
  xs: "gap-1",
  sm: "gap-2",
  md: "gap-3",
};

type ListProps = {
  children: ReactNode;
  gap?: ListGap;
  className?: string;
};

export function List({ children, gap = "sm", className = "" }: ListProps) {
  return (
    <ul className={`grid ${GAP_CLASS[gap]} text-sm leading-6 text-secondary-fg ${className}`}>{children}</ul>
  );
}

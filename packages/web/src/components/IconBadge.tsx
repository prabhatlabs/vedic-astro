import type { ReactNode } from "react";

type IconBadgeProps = {
  children: ReactNode;
  className?: string;
};

export function IconBadge({ children, className = "" }: IconBadgeProps) {
  return (
    <span
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary-bg text-primary-text ring-1 ring-accent-soft ${className}`}
    >
      {children}
    </span>
  );
}

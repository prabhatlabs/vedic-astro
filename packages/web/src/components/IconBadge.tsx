import type { ReactNode } from "react";

type IconBadgeProps = {
  children: ReactNode;
  className?: string;
};

export function IconBadge({ children, className = "" }: IconBadgeProps) {
  return (
    <span
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ivory-deep text-maroon ring-1 ring-gold-soft ${className}`}
    >
      {children}
    </span>
  );
}

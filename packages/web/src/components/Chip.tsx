import type { ReactNode } from "react";

type ChipVariant = "meta" | "eyebrow";

const VARIANT_CLASS: Record<ChipVariant, string> = {
  meta: "inline-flex items-center gap-1.5 rounded-full border border-secondary-border bg-surface-bg px-3 py-1",
  eyebrow:
    "inline-flex items-center gap-2 rounded-full border border-secondary-border bg-surface-bg/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-primary-text",
};

type ChipProps = {
  children: ReactNode;
  icon?: ReactNode;
  variant?: ChipVariant;
  className?: string;
};

export function Chip({ children, icon, variant = "meta", className = "" }: ChipProps) {
  return (
    <span className={`${VARIANT_CLASS[variant]} ${className}`}>
      {icon}
      {children}
    </span>
  );
}

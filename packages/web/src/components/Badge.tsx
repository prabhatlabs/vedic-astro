import type { ReactNode } from "react";

type Tone = "accent" | "primary" | "success" | "secondary";

const TONE_CLASS: Record<Tone, string> = {
  accent: "bg-secondary-bg text-primary-text ring-1 ring-accent-soft",
  primary: "bg-primary-bg text-primary-fg",
  success: "bg-success/10 text-success",
  secondary: "bg-secondary-bg text-secondary-fg",
};

type BadgeProps = {
  tone?: Tone;
  children: ReactNode;
};

export function Badge({ tone = "accent", children }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide ${TONE_CLASS[tone]}`}>
      {children}
    </span>
  );
}

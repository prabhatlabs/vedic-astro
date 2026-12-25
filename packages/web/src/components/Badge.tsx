import type { ReactNode } from "react";

type Tone = "gold" | "maroon" | "success" | "muted";

const TONE_CLASS: Record<Tone, string> = {
  gold: "bg-ivory-deep text-maroon ring-1 ring-gold-soft",
  maroon: "bg-maroon text-parchment",
  success: "bg-success/10 text-success",
  muted: "bg-ivory-deep text-muted",
};

type BadgeProps = {
  tone?: Tone;
  children: ReactNode;
};

export function Badge({ tone = "gold", children }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${TONE_CLASS[tone]}`}>
      {children}
    </span>
  );
}

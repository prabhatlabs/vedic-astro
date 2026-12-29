import { OmIcon } from "./OmIcon.tsx";
import type { ReactNode } from "react";

type EyebrowVariant = "section" | "label";

const VARIANT_CLASS: Record<EyebrowVariant, string> = {
  section: "text-xs font-medium uppercase tracking-[0.22em] text-accent-text",
  label: "text-xs font-medium uppercase tracking-[0.18em] text-accent-text",
};

type EyebrowProps = {
  children: ReactNode;
  variant?: EyebrowVariant;
  withOm?: boolean;
  className?: string;
};

export function Eyebrow({ children, variant = "section", withOm = false, className = "" }: EyebrowProps) {
  const classes = [withOm ? "flex items-center gap-2" : "", VARIANT_CLASS[variant], className]
    .filter(Boolean)
    .join(" ");
  return (
    <p className={classes}>
      {withOm ? <OmIcon className="shrink-0 text-sm" /> : null}
      {children}
    </p>
  );
}

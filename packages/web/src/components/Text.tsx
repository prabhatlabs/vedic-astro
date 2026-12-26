import type { ReactNode } from "react";

type TextElement = "p" | "span" | "div";

type TextVariant =
  | "base"
  | "lead"
  | "body"
  | "description"
  | "muted"
  | "small"
  | "caption"
  | "label"
  | "emphasis";

const VARIANT_CLASS: Record<TextVariant, string> = {
  base: "",
  lead: "text-base leading-7 text-secondary-fg",
  body: "text-sm leading-6 text-body-fg",
  description: "text-sm leading-6 text-secondary-fg",
  muted: "text-sm text-secondary-fg",
  small: "text-xs text-secondary-fg",
  caption: "text-xs font-medium tracking-wide text-secondary-fg",
  label: "text-xs font-medium uppercase tracking-wide text-secondary-fg",
  emphasis: "font-medium text-primary-text",
};

type TextProps = {
  children: ReactNode;
  as?: TextElement;
  variant?: TextVariant;
  className?: string;
};

export function Text({ children, as: Tag = "p", variant = "base", className = "" }: TextProps) {
  const classes = [VARIANT_CLASS[variant], className].filter(Boolean).join(" ");
  return <Tag className={classes || undefined}>{children}</Tag>;
}

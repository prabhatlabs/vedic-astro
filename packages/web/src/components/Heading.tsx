import type { ReactNode } from "react";

type HeadingLevel = "h1" | "h2" | "h3" | "h4";

type HeadingSize = "hero" | "page" | "section" | "feature" | "sub" | "state" | "card";

const SIZE_CLASS: Record<HeadingSize, string> = {
  hero: "text-[3.15rem] leading-[0.95] sm:text-6xl lg:text-7xl",
  page: "text-4xl sm:text-5xl lg:text-6xl",
  section: "text-4xl sm:text-5xl",
  feature: "text-4xl",
  sub: "text-2xl",
  state: "text-3xl",
  card: "text-[1.7rem] leading-none",
};

type HeadingProps = {
  children: ReactNode;
  as?: HeadingLevel;
  size?: HeadingSize;
  className?: string;
};

export function Heading({ children, as: Tag = "h2", size = "section", className = "" }: HeadingProps) {
  return <Tag className={`font-display text-primary-text ${SIZE_CLASS[size]} ${className}`}>{children}</Tag>;
}

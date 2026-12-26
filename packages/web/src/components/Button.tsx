import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const VARIANT_CLASS: Record<Variant, string> = {
  primary:
    "bg-primary-bg text-primary-fg hover:bg-primary-bg-hover shadow-button disabled:bg-accent-soft disabled:text-secondary-fg",
  secondary:
    "border border-primary-text/25 bg-surface-bg text-primary-text hover:bg-secondary-bg disabled:text-secondary-fg",
  ghost: "text-primary-text hover:bg-secondary-bg disabled:text-secondary-fg",
};

const SIZE_CLASS: Record<Size, string> = {
  sm: "px-4 py-2",
  md: "px-5 py-2.5",
  lg: "px-6 py-3",
};

function buttonClassName(variant: Variant, size: Size, className: string): string {
  return `inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium tracking-wide transition hover:-translate-y-0.5 ${SIZE_CLASS[size]} ${VARIANT_CLASS[variant]} ${className}`;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button className={buttonClassName(variant, size, className)} {...props}>
      {children}
    </button>
  );
}

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
};

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <a className={buttonClassName(variant, size, className)} {...props}>
      {children}
    </a>
  );
}

import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

const VARIANT_CLASS: Record<Variant, string> = {
  primary:
    "bg-primary-bg text-primary-fg hover:bg-primary-bg-hover shadow-button disabled:bg-accent-soft disabled:text-secondary-fg",
  secondary:
    "border border-primary-text/25 bg-surface-bg text-primary-text hover:bg-secondary-bg disabled:text-secondary-fg",
  ghost: "text-primary-text hover:bg-secondary-bg disabled:text-secondary-fg",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children: ReactNode;
};

export function Button({ variant = "primary", className = "", children, ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium tracking-wide transition hover:-translate-y-0.5 ${VARIANT_CLASS[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

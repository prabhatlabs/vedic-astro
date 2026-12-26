import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

const VARIANT_CLASS: Record<Variant, string> = {
  primary:
    "bg-maroon text-parchment hover:bg-maroon-deep shadow-[0_10px_24px_rgb(107_45_26_/_0.18)] disabled:bg-gold-soft disabled:text-muted",
  secondary:
    "border border-maroon/25 bg-parchment text-maroon hover:bg-ivory-deep disabled:text-muted",
  ghost: "text-maroon hover:bg-ivory-deep disabled:text-muted",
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

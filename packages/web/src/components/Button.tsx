import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

const VARIANT_CLASS: Record<Variant, string> = {
  primary:
    "bg-saffron text-ink hover:bg-[#e6d41a] shadow-[0_8px_24px_-6px_rgb(242_229_74_/_0.55)] disabled:bg-gold-soft disabled:text-muted",
  secondary:
    "border border-line bg-white text-ink hover:bg-ivory-deep disabled:text-muted",
  ghost: "text-ink hover:bg-ivory-deep disabled:text-muted",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children: ReactNode;
};

export function Button({ variant = "primary", className = "", children, ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold tracking-wide transition ${VARIANT_CLASS[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

const VARIANT_CLASS: Record<Variant, string> = {
  primary:
    "bg-saffron text-maroon-deep hover:bg-saffron-deep hover:text-parchment shadow-sm disabled:bg-gold-soft disabled:text-muted",
  secondary:
    "border border-gold bg-parchment text-maroon hover:bg-ivory-deep disabled:text-muted",
  ghost: "text-maroon hover:bg-ivory-deep disabled:text-muted",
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

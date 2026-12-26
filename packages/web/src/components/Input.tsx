import type { InputHTMLAttributes, ReactNode } from "react";
import { controlClassName } from "./Field.tsx";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
  leadingIcon?: ReactNode;
  className?: string;
};

export function Input({ invalid = false, leadingIcon, className = "", ...props }: InputProps) {
  const padding = leadingIcon ? "py-2.5 pl-9 pr-3" : "px-3 py-2.5";
  const input = <input className={`${controlClassName(invalid)} ${padding} ${className}`} {...props} />;
  if (!leadingIcon) return input;
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary-fg">
        {leadingIcon}
      </span>
      {input}
    </div>
  );
}

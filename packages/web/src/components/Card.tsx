import type { ReactNode } from "react";
import { IconBadge } from "./IconBadge.tsx";

type CardProps = {
  title?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Card({ title, icon, action, children, className = "" }: CardProps) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-line bg-white p-5 shadow-[0_4px_12px_rgb(10_8_32_/_0.06),0_8px_28px_rgb(10_8_32_/_0.05)] ${className}`}
    >
      {title || action || icon ? (
        <header className="mb-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              {icon ? <IconBadge>{icon}</IconBadge> : null}
              {title ? <h2 className="font-display text-2xl font-semibold text-ink">{title}</h2> : <span />}
            </div>
            {action}
          </div>
          <div className="mt-3 h-px bg-gradient-to-r from-saffron via-gold-soft to-transparent" />
        </header>
      ) : null}
      {children}
    </section>
  );
}

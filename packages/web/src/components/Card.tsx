import type { ReactNode } from "react";

type CardProps = {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Card({ title, action, children, className = "" }: CardProps) {
  return (
    <section className={`min-w-0 rounded-2xl border border-line bg-parchment p-5 shadow-[0_8px_24px_rgb(107_45_26_/_0.05)] ${className}`}>
      {title || action ? (
        <header className="mb-4 flex items-center justify-between gap-3">
          {title ? <h2 className="font-display text-2xl text-maroon">{title}</h2> : <span />}
          {action}
        </header>
      ) : null}
      {children}
    </section>
  );
}

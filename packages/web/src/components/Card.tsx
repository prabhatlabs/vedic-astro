import type { ReactNode } from "react";
import { Heading } from "./Heading.tsx";
import { IconBadge } from "./IconBadge.tsx";

type CardProps = {
  title?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  align?: "left" | "center";
};

export function Card({ title, icon, action, children, className = "", align = "left" }: CardProps) {
  const centered = align === "center";

  return (
    <section
      className={`card-lift flex h-full min-w-0 flex-col rounded-[1.35rem] border border-secondary-border/80 bg-surface-bg p-5 shadow-card sm:p-6 ${className}`}
    >
      {title || action || icon ? (
        <header className="mb-5">
          <div className={`flex items-center gap-3 ${centered ? "flex-col text-center" : "justify-between"}`}>
            <div className={`flex min-w-0 items-center gap-3 ${centered ? "flex-col" : ""}`}>
              {icon ? <IconBadge>{icon}</IconBadge> : null}
              {title ? (
                <Heading as="h2" size="card">
                  {title}
                </Heading>
              ) : (
                <span />
              )}
            </div>
            {action}
          </div>
          <div
            className={`mt-4 h-px ${centered ? "bg-gradient-to-r from-transparent via-accent to-transparent" : "bg-gradient-to-r from-accent via-accent-soft to-transparent"}`}
          />
        </header>
      ) : null}
      <div className={`flex min-h-0 flex-1 flex-col ${centered ? "text-center" : ""}`}>{children}</div>
    </section>
  );
}

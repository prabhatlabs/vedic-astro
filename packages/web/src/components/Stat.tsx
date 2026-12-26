import type { ReactNode } from "react";

type StatProps = {
  label: string;
  children: ReactNode;
  className?: string;
};

export function Stat({ label, children, className = "" }: StatProps) {
  return (
    <div className={className}>
      <p className="text-xs font-medium uppercase tracking-wide text-secondary-fg">{label}</p>
      <p className="mt-1 font-medium">{children}</p>
    </div>
  );
}

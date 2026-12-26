import type { ReactNode } from "react";

type ListCardProps = {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  className?: string;
};

export function ListCard({ title, description, icon, className = "" }: ListCardProps) {
  return (
    <li className={`rounded-xl border border-secondary-border bg-surface-alt-bg px-4 py-3 ${className}`}>
      <div className="flex items-center gap-2 font-medium text-primary-text">
        {icon}
        <span>{title}</span>
      </div>
      {description ? <div className="mt-1 text-sm text-secondary-fg">{description}</div> : null}
    </li>
  );
}

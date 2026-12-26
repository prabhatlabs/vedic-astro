import type { ReactNode } from "react";

type SelectableCardProps = {
  selected?: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
};

export function SelectableCard({ selected = false, onClick, children, className = "" }: SelectableCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border p-4 text-left transition ${
        selected ? "border-accent bg-secondary-bg" : "border-secondary-border bg-surface-bg hover:border-accent-soft"
      } ${className}`}
    >
      {children}
    </button>
  );
}

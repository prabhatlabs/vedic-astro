import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  message: string;
  action?: ReactNode;
};

export function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-accent-soft bg-surface-bg px-6 py-12 text-center">
      <h2 className="font-display text-3xl text-primary-text">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-secondary-fg">{message}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

import type { ReactNode } from "react";

type FieldProps = {
  label: string;
  htmlFor: string;
  icon?: ReactNode | undefined;
  hint?: string | undefined;
  error?: string | undefined;
  children: ReactNode;
  className?: string;
};

export function controlClassName(invalid = false): string {
  return `w-full min-w-0 max-w-full rounded-xl border bg-surface-alt-bg/60 text-body-fg outline-none transition placeholder:text-secondary-fg/70 focus:border-accent-bg focus:ring-2 focus:ring-accent-soft ${
    invalid ? "border-danger" : "border-secondary-border"
  }`;
}

export function Field({ label, htmlFor, icon, hint, error, children, className = "" }: FieldProps) {
  return (
    <div className={`grid min-w-0 w-full gap-1.5 text-sm ${className}`}>
      <label className="inline-flex items-center gap-1.5 font-medium text-primary-text" htmlFor={htmlFor}>
        {icon ? <span className="text-accent-text">{icon}</span> : null}
        {label}
      </label>
      {children}
      {hint && !error ? <span className="text-xs text-secondary-fg">{hint}</span> : null}
      {error ? <span className="text-xs text-danger">{error}</span> : null}
    </div>
  );
}

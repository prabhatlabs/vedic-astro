import type { InputHTMLAttributes, ReactNode } from "react";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon?: ReactNode;
  error?: string | undefined;
  hint?: string | undefined;
};

export function TextField({ label, icon, error, hint, id, className = "", ...props }: TextFieldProps) {
  const fieldId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <label className="grid min-w-0 w-full gap-1.5 text-sm" htmlFor={fieldId}>
      <span className="inline-flex items-center gap-1.5 font-medium text-primary-text">
        {icon ? <span className="text-accent-text">{icon}</span> : null}
        {label}
      </span>
      <input
        id={fieldId}
        className={`w-full min-w-0 max-w-full rounded-xl border bg-surface-alt-bg/60 px-3 py-2.5 text-body-fg outline-none transition placeholder:text-secondary-fg/70 focus:border-accent-bg focus:ring-2 focus:ring-accent-soft ${
          error ? "border-danger" : "border-secondary-border"
        } ${className}`}
        {...props}
      />
      {hint && !error ? <span className="text-xs text-secondary-fg">{hint}</span> : null}
      {error ? <span className="text-xs text-danger">{error}</span> : null}
    </label>
  );
}

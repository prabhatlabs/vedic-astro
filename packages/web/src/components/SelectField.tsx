import type { ReactNode, SelectHTMLAttributes } from "react";

type Option = {
  value: string;
  label: string;
};

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  icon?: ReactNode;
  options: Option[];
  error?: string | undefined;
};

export function SelectField({ label, icon, options, error, id, className = "", ...props }: SelectFieldProps) {
  const fieldId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <label className="grid min-w-0 w-full gap-1.5 text-sm" htmlFor={fieldId}>
      <span className="inline-flex items-center gap-1.5 font-medium text-primary-text">
        {icon ? <span className="text-accent-text">{icon}</span> : null}
        {label}
      </span>
      <select
        id={fieldId}
        className={`w-full min-w-0 max-w-full truncate rounded-xl border bg-surface-alt-bg/60 px-3 py-2.5 text-body-fg outline-none transition focus:border-accent-bg focus:ring-2 focus:ring-accent-soft ${
          error ? "border-danger" : "border-secondary-border"
        } ${className}`}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? <span className="text-xs text-danger">{error}</span> : null}
    </label>
  );
}

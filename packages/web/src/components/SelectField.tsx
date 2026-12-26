import type { ReactNode, SelectHTMLAttributes } from "react";
import { controlClassName, Field } from "./Field.tsx";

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
    <Field label={label} htmlFor={fieldId} icon={icon} error={error}>
      <select
        id={fieldId}
        className={`${controlClassName(Boolean(error))} px-3 py-2.5 truncate ${className}`}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

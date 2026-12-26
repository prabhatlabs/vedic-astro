import type { InputHTMLAttributes, ReactNode } from "react";
import { Field } from "./Field.tsx";
import { Input } from "./Input.tsx";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon?: ReactNode;
  error?: string | undefined;
  hint?: string | undefined;
};

export function TextField({ label, icon, error, hint, id, className = "", ...props }: TextFieldProps) {
  const fieldId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <Field label={label} htmlFor={fieldId} icon={icon} error={error} hint={hint}>
      <Input id={fieldId} invalid={Boolean(error)} className={className} {...props} />
    </Field>
  );
}

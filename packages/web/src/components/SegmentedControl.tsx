type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

type SegmentedControlProps<T extends string> = {
  label?: string;
  /** Accessible name when there is no visible label. */
  ariaLabel?: string;
  value: T;
  options: Array<SegmentedOption<T>>;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({
  label,
  ariaLabel,
  value,
  options,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div className="grid w-fit max-w-full gap-1.5">
      {label ? <span className="text-sm font-medium text-primary-text">{label}</span> : null}
      <div
        role="group"
        aria-label={ariaLabel ?? label}
        className="inline-flex w-fit max-w-full flex-wrap rounded-3xl border border-secondary-border bg-secondary-bg p-1"
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ${
                active ? "bg-surface-bg text-primary-text shadow-chip" : "text-secondary-fg hover:text-primary-text"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

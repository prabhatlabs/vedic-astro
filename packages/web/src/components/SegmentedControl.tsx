type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

type SegmentedControlProps<T extends string> = {
  label?: string;
  value: T;
  options: Array<SegmentedOption<T>>;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div className="grid w-fit gap-1.5">
      {label ? <span className="text-sm font-medium text-maroon">{label}</span> : null}
      <div className="inline-flex w-fit rounded-full border border-line bg-ivory-deep p-1">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                active ? "bg-parchment text-maroon shadow-sm" : "text-muted hover:text-maroon"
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

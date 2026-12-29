import { OmIcon } from "./OmIcon.tsx";

type SpinnerProps = {
  label?: string;
};

export function Spinner({ label = "Loading" }: SpinnerProps) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-primary-text">
      <span className="relative flex h-8 w-8 items-center justify-center">
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-accent-soft border-t-primary-text" />
        <OmIcon className="text-sm" />
      </span>
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

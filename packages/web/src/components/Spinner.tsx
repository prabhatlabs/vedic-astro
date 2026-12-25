type SpinnerProps = {
  label?: string;
};

export function Spinner({ label = "Loading" }: SpinnerProps) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-maroon">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-gold-soft border-t-maroon" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

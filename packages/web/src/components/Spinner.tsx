type SpinnerProps = {
  label?: string;
};

export function Spinner({ label = "Loading" }: SpinnerProps) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-maroon">
      <span className="relative flex h-8 w-8 items-center justify-center">
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-gold-soft border-t-maroon" />
        ॐ
      </span>
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

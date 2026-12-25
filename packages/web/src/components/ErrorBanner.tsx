type ErrorBannerProps = {
  title?: string;
  message: string;
};

export function ErrorBanner({ title = "Something went wrong", message }: ErrorBannerProps) {
  return (
    <div className="rounded-2xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
      <p className="font-semibold">{title}</p>
      <p className="mt-1">{message}</p>
    </div>
  );
}

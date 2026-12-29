export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-xl bg-secondary-bg motion-reduce:animate-none ${className}`} />;
}

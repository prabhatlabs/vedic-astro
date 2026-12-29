import { OmIcon } from "./OmIcon.tsx";
type OrnamentProps = {
  className?: string;
};

export function LotusMark({ className = "h-8 w-8" }: OrnamentProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d="M32 54c-8-8-12-16-12-24 0-6 4-10 8-10 2 6 3 12 4 18 1-6 2-12 4-18 4 0 8 4 8 10 0 8-4 16-12 24Z"
        className="fill-current"
        opacity="0.9"
      />
      <path
        d="M18 40c-6-2-10-7-10-13 4-1 9 1 13 5 2-6 5-11 11-14 6 3 9 8 11 14 4-4 9-6 13-5 0 6-4 11-10 13"
        fill="none"
        className="stroke-current"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="32" cy="30" r="3.2" className="fill-surface-warm-bg" />
    </svg>
  );
}

export function Ornament({ className = "" }: OrnamentProps) {
  return (
    <div className={`flex items-center justify-center gap-3 text-primary-text ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-accent sm:w-24" />
      <span className="h-1.5 w-1.5 rotate-45 bg-accent-bg" />
      <OmIcon className="animate-om-breathe text-2xl text-primary-text" />
      <span className="h-1.5 w-1.5 rotate-45 bg-accent-bg" />
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-accent sm:w-24" />
    </div>
  );
}

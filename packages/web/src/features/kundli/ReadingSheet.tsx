import type { ReactNode } from "react";
import { LuMessageCircle } from "react-icons/lu";
import { Eyebrow } from "../../components/Eyebrow.tsx";
import { Skeleton } from "../../components/Skeleton.tsx";
import { ZodiacWheel } from "../../components/ZodiacWheel.tsx";

export const SHEET_CLASS = "rounded-[1.35rem] border border-secondary-border/80 bg-surface-bg shadow-card";
export const PROSE_CLASS = "max-w-[74ch] text-[0.95rem] leading-7 text-body-fg";

export function ReadingSheet({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`${SHEET_CLASS} p-5 sm:p-8 ${className}`}>{children}</section>;
}

export function GoldRule({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`h-px bg-gradient-to-r from-accent via-accent-soft to-transparent ${className}`} />;
}

export function SectionHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <header className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <Eyebrow variant="label" withOm>
            {eyebrow}
          </Eyebrow>
          <h2 className="mt-1 text-4xl leading-tight text-primary-text">{title}</h2>
        </div>
        {action}
      </div>
      {description ? <p className={PROSE_CLASS}>{description}</p> : null}
      <GoldRule />
    </header>
  );
}

/** Maroon feature card in the style of the homepage artwork. */
type FeatureCardProps = { eyebrow: string; title: string; children: ReactNode; className?: string; wheel?: boolean };

export function FeatureCard({ eyebrow, title, children, className = "", wheel = false }: FeatureCardProps) {
  if (wheel) {
    return (
      <section className={`rounded-[1.35rem] border border-accent bg-primary-bg p-2 shadow-card-back ${className}`}>
        <div className="relative overflow-hidden rounded-2xl border border-accent-soft/40 px-5 pb-36 pt-7 sm:min-h-72 sm:px-9 sm:py-12">
          <ZodiacWheel
            om
            inner={0.55}
            iconSize={0.2}
            className="absolute -bottom-20 -right-20 w-72 text-accent opacity-40 sm:-bottom-24 sm:-right-16 sm:w-96"
          />
          <div className="relative sm:max-w-[62%]">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent-soft">{eyebrow}</p>
            <h2 className="mt-3 text-4xl leading-[1.05] text-primary-fg sm:text-5xl">{title}</h2>
            <div className="mt-4 text-[0.95rem] leading-7 text-primary-fg/85">{children}</div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={`rounded-[1.35rem] border border-accent bg-primary-bg p-2 shadow-card-back ${className}`}>
      <div className="relative h-full overflow-hidden rounded-2xl border border-accent-soft/40 px-5 py-7 sm:px-9 sm:py-9">
        <svg viewBox="-100 -100 200 200" aria-hidden className="animate-mandala pointer-events-none absolute -right-16 -top-16 h-64 w-64 fill-none stroke-accent opacity-20">
          <circle r="96" strokeWidth="0.8" />
          <circle r="70" strokeWidth="0.8" />
          <circle r="40" strokeWidth="0.8" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="40" x2="96" strokeWidth="0.8" transform={`rotate(${i * 30})`} />
          ))}
        </svg>
        <div className="relative">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-accent-soft">{eyebrow}</p>
          <h2 className="mt-3 max-w-xl text-4xl leading-[1.05] text-primary-fg sm:text-5xl">{title}</h2>
          <div className="mt-4 max-w-[62ch] text-[0.95rem] leading-7 text-primary-fg/85">{children}</div>
        </div>
      </div>
    </section>
  );
}

export function AskLink({ onClick, label = "Ask about this" }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full py-1 text-sm font-medium text-primary-text underline-offset-4 hover:underline"
    >
      <LuMessageCircle aria-hidden className="text-accent-text" />
      {label}
    </button>
  );
}

export function GuideDisclaimer({ text }: { text: string }) {
  return <p className="text-xs leading-5 text-secondary-fg">{text}</p>;
}

export function GuidePending() {
  return (
    <ReadingSheet>
      <p className={PROSE_CLASS}>Your reading is not available yet. Please try again in a moment.</p>
    </ReadingSheet>
  );
}

export function ReadingSkeleton() {
  return (
    <div role="status" className="grid gap-5">
      <span className="sr-only">Preparing your reading...</span>
      <Skeleton className="h-56 rounded-[1.35rem]" />
      <ReadingSheet className="grid gap-4">
        <Skeleton className="h-7 w-1/2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-3/4" />
      </ReadingSheet>
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-32 rounded-[1.35rem]" />
        <Skeleton className="h-32 rounded-[1.35rem]" />
      </div>
    </div>
  );
}

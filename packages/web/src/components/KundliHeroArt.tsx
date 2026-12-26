function NorthChart({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
      <rect x="8" y="8" width="204" height="204" fill="none" className="stroke-gold-soft" strokeWidth="2.4" />
      <polygon points="110,8 212,110 110,212 8,110" fill="none" className="stroke-gold-soft" strokeWidth="1.8" />
      <line x1="8" y1="8" x2="212" y2="212" className="stroke-gold-soft" strokeWidth="1.8" />
      <line x1="212" y1="8" x2="8" y2="212" className="stroke-gold-soft" strokeWidth="1.8" />
    </svg>
  );
}

function MoonPhases() {
  return (
    <svg viewBox="0 0 120 20" className="mt-5 h-5 w-28" aria-hidden="true">
      <circle cx="10" cy="10" r="4" className="fill-gold-soft" />
      <circle cx="34" cy="10" r="7" className="fill-saffron" />
      <path d="M60 3a7 7 0 1 0 0 14 7 7 0 0 1 0-14z" className="fill-gold-soft" />
      <circle cx="86" cy="10" r="7" className="fill-saffron" />
      <circle cx="110" cy="10" r="4" className="fill-gold-soft" />
    </svg>
  );
}

export function KundliHeroArt() {
  return (
    <div className="relative mx-auto h-[18.5rem] w-full max-w-[22rem] sm:h-[26rem] sm:max-w-[26rem]">
      <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-soft/40 blur-3xl sm:h-64 sm:w-64" />
      <svg
        viewBox="0 0 320 320"
        className="animate-mandala absolute inset-0 h-full w-full opacity-45"
        aria-hidden="true"
      >
        <circle cx="160" cy="160" r="148" fill="none" className="stroke-gold" strokeWidth="0.8" />
        <circle cx="160" cy="160" r="128" fill="none" className="stroke-gold" strokeWidth="0.6" />
        {Array.from({ length: 12 }, (_, index) => {
          const angle = ((index * 30 - 90) * Math.PI) / 180;
          const x = 160 + Math.cos(angle) * 148;
          const y = 160 + Math.sin(angle) * 148;
          return <circle key={index} cx={x} cy={y} r="2.4" className="fill-saffron" />;
        })}
      </svg>

      <div className="animate-float-slow absolute right-1 top-10 h-[13.6rem] w-[10.2rem] sm:right-2 sm:top-12 sm:h-[19rem] sm:w-[14.2rem]">
        <div className="h-full w-full rotate-[16deg] rounded-[1.25rem] border border-gold bg-maroon-deep p-3 shadow-[0_24px_50px] shadow-maroon-deep/[0.28] sm:rounded-[1.35rem] sm:p-4">
          <div className="flex h-full flex-col rounded-[0.9rem] border border-gold-soft/50 p-2 sm:rounded-[1rem] sm:p-3">
            <NorthChart className="h-full w-full" />
          </div>
        </div>
      </div>

      <div className="animate-float absolute left-0 top-4 h-[14.2rem] w-[10.6rem] sm:left-1 sm:top-6 sm:h-[19.8rem] sm:w-[14.6rem]">
        <div className="h-full w-full -rotate-[10deg] rounded-[1.25rem] border border-gold bg-maroon p-3 shadow-[0_28px_55px] shadow-maroon-deep/[0.32] sm:rounded-[1.35rem] sm:p-4">
        <div className="relative flex h-full flex-col items-center justify-center rounded-[0.9rem] border border-gold-soft/60 px-2 sm:rounded-[1rem] sm:px-3">
          <span className="absolute left-2.5 top-2.5 h-1.5 w-1.5 rotate-45 bg-saffron sm:left-3 sm:top-3 sm:h-2 sm:w-2" />
          <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rotate-45 bg-saffron sm:right-3 sm:top-3 sm:h-2 sm:w-2" />
          <span className="absolute bottom-2.5 left-2.5 h-1.5 w-1.5 rotate-45 bg-saffron sm:bottom-3 sm:left-3 sm:h-2 sm:w-2" />
          <span className="absolute bottom-2.5 right-2.5 h-1.5 w-1.5 rotate-45 bg-saffron sm:bottom-3 sm:right-3 sm:h-2 sm:w-2" />
          <p className="animate-om-breathe font-display text-6xl leading-none text-gold-soft sm:text-7xl">ॐ</p>
          <p className="mt-2 text-[9px] uppercase tracking-[0.28em] text-gold sm:mt-3 sm:text-[10px]">Janam Kundli</p>
          <MoonPhases />
        </div>
        </div>
      </div>
    </div>
  );
}

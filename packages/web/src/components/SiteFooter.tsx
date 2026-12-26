import { Link } from "react-router-dom";

const GENERATED = [
  "Sidereal janam kundli from date, time, and place of birth",
  "Lahiri ayanamsa planetary positions",
  "Whole-sign houses counted from the lagna",
];

const PROVIDED = [
  "Birth panchang, avakhada, and nama-akshara",
  "North and South Indian charts with vargas",
  "Vimshottari dasha periods",
  "Career, marriage, business, future, and horoscope sections",
  "A free traditional report from the same kundli",
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-secondary-border/80 bg-page-bg/90">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)_minmax(0,1fr)] md:gap-10">
        <div className="grid gap-3">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-bg font-display text-xl text-accent-fg">
              ॐ
            </span>
            <span>
              <span className="block font-display text-2xl leading-none text-primary-text">Vedic Astro</span>
              <span className="text-[11px] uppercase tracking-[0.2em] text-secondary-fg">Janam Kundli</span>
            </span>
          </Link>
          <p className="max-w-sm text-sm leading-6 text-secondary-fg">
            A free Parashari kundli generated from the birth moment, then opened into the traditional sections of the
            same chart.
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent-text">What we generate</p>
          <ul className="mt-3 grid gap-2 text-sm leading-6 text-secondary-fg">
            {GENERATED.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-accent-text">What you receive</p>
          <ul className="mt-3 grid gap-2 text-sm leading-6 text-secondary-fg">
            {PROVIDED.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-secondary-border/70">
        <p className="mx-auto max-w-6xl px-4 py-4 text-center text-xs leading-5 text-secondary-fg sm:px-6">
          Interpretations follow traditional Parashari practice. They are guidance from the calculated kundli, not
          scientific forecasts.
        </p>
      </div>
    </footer>
  );
}

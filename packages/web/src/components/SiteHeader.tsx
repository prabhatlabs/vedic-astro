import { Link } from "react-router-dom";
import { LuSparkles } from "react-icons/lu";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-saffron font-display text-xl text-ink">
            ॐ
          </span>
          <span>
            <span className="block font-display text-2xl font-semibold leading-none text-ink">Vedic Astro</span>
            <span className="text-xs uppercase tracking-[0.18em] text-muted">Janam Kundli</span>
          </span>
        </Link>
        <p className="hidden items-center gap-2 text-sm text-muted sm:flex">
          <LuSparkles className="text-saffron-deep" />
          Parashari calculation, traditional presentation
        </p>
      </div>
    </header>
  );
}

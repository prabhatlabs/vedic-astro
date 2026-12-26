import { Link, useLocation } from "react-router-dom";

export function SiteHeader() {
  const location = useLocation();
  const onHome = location.pathname === "/";

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-[#fffaf0]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link to="/" className="flex items-center gap-3">
          <span className="animate-om-breathe flex h-11 w-11 items-center justify-center rounded-full bg-saffron font-display text-2xl text-maroon-deep shadow-sm">
            ॐ
          </span>
          <span>
            <span className="block font-display text-2xl leading-none text-maroon">Vedic Astro</span>
            <span className="text-[11px] uppercase tracking-[0.2em] text-muted">Janam Kundli</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted md:flex">
          <a className="transition hover:text-maroon" href={onHome ? "#how-it-works" : "/#how-it-works"}>
            How it works
          </a>
          <a className="transition hover:text-maroon" href={onHome ? "#included" : "/#included"}>
            Includes
          </a>
        </nav>
        <a
          href={onHome ? "#birth-form" : "/"}
          className="inline-flex items-center rounded-full bg-maroon px-4 py-2 text-sm font-medium text-parchment transition hover:bg-maroon-deep"
        >
          {onHome ? "Create Kundli" : "New Kundli"}
        </a>
      </div>
    </header>
  );
}

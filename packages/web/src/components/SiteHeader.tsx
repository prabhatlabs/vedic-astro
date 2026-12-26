import { Link, useLocation } from "react-router-dom";

export function SiteHeader() {
  const location = useLocation();
  const onHome = location.pathname === "/";

  return (
    <header className="sticky top-0 z-30 border-b border-secondary-border/70 bg-page-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link to="/" className="flex items-center gap-3">
          <span className="animate-om-breathe flex h-11 w-11 items-center justify-center rounded-full bg-accent-bg font-display text-2xl text-accent-fg shadow-chip">
            ॐ
          </span>
          <span>
            <span className="block font-display text-2xl leading-none text-primary-text">Vedic Astro</span>
            <span className="text-[11px] uppercase tracking-[0.2em] text-secondary-fg">Janam Kundli</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-secondary-fg md:flex">
          <a className="transition hover:text-primary-text" href={onHome ? "#how-it-works" : "/#how-it-works"}>
            How it works
          </a>
          <a className="transition hover:text-primary-text" href={onHome ? "#included" : "/#included"}>
            Includes
          </a>
        </nav>
        <a
          href={onHome ? "#birth-form" : "/"}
          className="inline-flex items-center rounded-full bg-primary-bg px-4 py-2 text-sm font-medium text-primary-fg transition hover:bg-primary-bg-hover"
        >
          {onHome ? "Create Kundli" : "New Kundli"}
        </a>
      </div>
    </header>
  );
}

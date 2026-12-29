import { OmIcon } from "./OmIcon.tsx";
import { Link } from "react-router-dom";

type BrandProps = {
  className?: string;
  markClassName?: string;
};

export function Brand({
  className = "",
  markClassName = "h-11 w-11 text-2xl animate-om-breathe shadow-chip",
}: BrandProps) {
  return (
    <Link to="/" className={`flex items-center gap-3 ${className}`}>
      <span
        className={`flex items-center justify-center rounded-full bg-accent-bg text-accent-fg ${markClassName}`}
      >
        <OmIcon />
      </span>
      <span>
        <span className="block font-display text-2xl leading-none text-primary-text">Vedic Astro</span>
        <span className="text-[11px] uppercase tracking-[0.2em] text-secondary-fg">Janam Kundli</span>
      </span>
    </Link>
  );
}

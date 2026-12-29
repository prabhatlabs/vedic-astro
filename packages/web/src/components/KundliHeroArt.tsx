import { useId } from "react";
import { OmIcon } from "./OmIcon.tsx";

const CHART_PATH = "M8 8H212V212H8Z M110 8L212 110L110 212L8 110Z M8 8L212 212 M212 8L8 212";

function ChartLines() {
  return (
    <path d={CHART_PATH} fill="none" className="stroke-accent-soft" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
  );
}

export function NorthChart({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 220" className={className} aria-hidden="true" shapeRendering="geometricPrecision">
      <ChartLines />
    </svg>
  );
}

function MoonPhases({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="10" cy="10" r="4" className="fill-accent-soft" />
      <circle cx="34" cy="10" r="7" className="fill-accent-bg" />
      <circle cx="60" cy="10" r="6.4" fill="none" className="stroke-accent-soft" strokeWidth="1.2" />
      <path d="M60 3a7 7 0 1 0 0 14z" className="fill-accent-soft" />
      <circle cx="86" cy="10" r="7" className="fill-accent-bg" />
      <circle cx="110" cy="10" r="4" className="fill-accent-soft" />
    </g>
  );
}

function CardShadow({ id, offset, blur, opacity }: { id: string; offset: number; blur: number; opacity: number }) {
  return (
    <filter id={id} x="-40%" y="-30%" width="180%" height="170%">
      <feGaussianBlur in="SourceAlpha" stdDeviation={blur} />
      <feOffset dy={offset} result="shadow" />
      <feFlood style={{ floodColor: "var(--color-primary-bg-hover)" }} floodOpacity={opacity} />
      <feComposite in2="shadow" operator="in" />
    </filter>
  );
}

const FRONT = { x: 4, y: 24, w: 276, h: 436 };
const BACK = { x: 168, y: 48, w: 240, h: 360 };
const INSET = 16;

/**
 * Drawn as one SVG at its displayed size. Rotation lives inside the SVG so the
 * browser never resamples a rotated or scaled bitmap, which keeps edges crisp.
 */
export function KundliHeroArt({ className = "" }: { className?: string }) {
  const id = useId();
  const backShadow = `${id}-back`;
  const frontShadow = `${id}-front`;
  const glow = `${id}-glow`;

  const cx = FRONT.x + FRONT.w / 2;
  const cy = FRONT.y + FRONT.h / 2;
  const bx = BACK.x + BACK.w / 2;
  const by = BACK.y + BACK.h / 2;
  const chartSize = BACK.w - 56;
  const corners = [
    [FRONT.x + 32, FRONT.y + 32],
    [FRONT.x + FRONT.w - 32, FRONT.y + 32],
    [FRONT.x + 32, FRONT.y + FRONT.h - 32],
    [FRONT.x + FRONT.w - 32, FRONT.y + FRONT.h - 32],
  ] as const;

  return (
    <svg
      viewBox="-28 7 477 470"
      className={`block h-auto w-full overflow-visible ${className}`}
      aria-hidden="true"
      shapeRendering="geometricPrecision"
      textRendering="geometricPrecision"
    >
      <defs>
        <CardShadow id={backShadow} offset={24} blur={25} opacity={0.28} />
        <CardShadow id={frontShadow} offset={28} blur={27} opacity={0.32} />
        <radialGradient id={glow}>
          <stop offset="0" style={{ stopColor: "var(--color-accent-soft)" }} stopOpacity="0.45" />
          <stop offset="1" style={{ stopColor: "var(--color-accent-soft)" }} stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="208" cy="208" r="220" fill={`url(#${glow})`} />

      <g className="animate-float-slow">
        <g transform={`rotate(16 ${bx} ${by})`}>
          <rect x={BACK.x} y={BACK.y} width={BACK.w} height={BACK.h} rx="22" filter={`url(#${backShadow})`} />
          <rect x={BACK.x} y={BACK.y} width={BACK.w} height={BACK.h} rx="22" className="fill-primary-bg-hover stroke-accent" strokeWidth="1.5" />
          <rect
            x={BACK.x + INSET}
            y={BACK.y + INSET}
            width={BACK.w - INSET * 2}
            height={BACK.h - INSET * 2}
            rx="16"
            fill="none"
            className="stroke-accent-soft"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
          <g transform={`translate(${bx - chartSize / 2} ${by - chartSize / 2}) scale(${chartSize / 220})`}>
            <ChartLines />
          </g>
        </g>
      </g>

      <g className="animate-float">
        <g transform={`rotate(-10 ${cx} ${cy})`}>
          <rect x={FRONT.x} y={FRONT.y} width={FRONT.w} height={FRONT.h} rx="22" filter={`url(#${frontShadow})`} />
          <rect x={FRONT.x} y={FRONT.y} width={FRONT.w} height={FRONT.h} rx="22" className="fill-primary-bg stroke-accent" strokeWidth="1.5" />
          <rect
            x={FRONT.x + INSET}
            y={FRONT.y + INSET}
            width={FRONT.w - INSET * 2}
            height={FRONT.h - INSET * 2}
            rx="16"
            fill="none"
            className="stroke-accent-soft"
            strokeOpacity="0.6"
            strokeWidth="1.5"
          />
          {corners.map(([x, y]) => (
            <path key={`${x}-${y}`} d={`M${x} ${y - 6}l6 6l-6 6l-6-6z`} className="fill-accent-bg" />
          ))}
          <g className="animate-om-glow">
            <OmIcon x={cx - 32} y={cy - 68} size={64} className="text-accent-soft" />
          </g>
          <text x={cx + 1.5} y={cy + 26} textAnchor="middle" fontSize="11" letterSpacing="3" className="fill-accent font-sans">
            JANAM KUNDLI
          </text>
          <MoonPhases x={cx - 60} y={cy + 48} />
        </g>
      </g>
    </svg>
  );
}

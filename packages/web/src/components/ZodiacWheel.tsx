import { OmIcon } from "./OmIcon.tsx";
import type { CSSProperties } from "react";
import { RASHI_ICONS } from "../assets/rashi/index.ts";

type ZodiacWheelProps = {
  /** Inner edge of the sign band as a share of the wheel radius (0 to 1). */
  inner?: number;
  /** Size of each icon as a share of the wheel diameter. */
  iconSize?: number;
  /** Show an upright Om in the centre. */
  om?: boolean;
  className?: string;
};

const OUTER = 98;
/** Share of each rashi SVG box that the drawing actually fills. */
const ARTWORK_FILL = 0.75;

/** Slowly turning ring of the twelve rashis. Icons stay upright and take the current text colour. */
export function ZodiacWheel({ inner = 0.6, iconSize = 0.2, om = false, className = "" }: ZodiacWheelProps) {
  const innerRadius = inner * 100;
  const middle = (innerRadius + OUTER) / 2;
  const omSize = `${iconSize * ARTWORK_FILL * 1.5 * 100}%`;

  return (
    <div aria-hidden data-zodiac-wheel className={`pointer-events-none aspect-square ${className}`}>
      <div className="animate-mandala relative h-full w-full">
        <svg viewBox="-100 -100 200 200" className="absolute inset-0 h-full w-full fill-none stroke-current">
          <circle r={OUTER} strokeWidth="1.1" />
          <circle r={innerRadius} strokeWidth="0.9" />
          <circle r={innerRadius - 3} strokeWidth="0.4" opacity="0.7" />
          {RASHI_ICONS.map((rashi, index) => (
            <g key={rashi.id} transform={`rotate(${index * 30 + 15})`}>
              <line y1={-OUTER} y2={-innerRadius} strokeWidth="0.4" opacity="0.55" />
              <rect x="-1.3" y={-OUTER - 1.3} width="2.6" height="2.6" transform={`rotate(45 0 ${-OUTER})`} className="fill-current stroke-none" />
            </g>
          ))}
        </svg>
        {RASHI_ICONS.map((rashi, index) => {
          // Anticlockwise from the top, following the order of the signs.
          const angle = (-(index * 30) - 90) * (Math.PI / 180);
          const style = {
            left: `${50 + (Math.cos(angle) * middle) / 2}%`,
            top: `${50 + (Math.sin(angle) * middle) / 2}%`,
            width: `${iconSize * 100}%`,
            height: `${iconSize * 100}%`,
            marginLeft: `${-iconSize * 50}%`,
            marginTop: `${-iconSize * 50}%`,
            "--rashi-mask": `url("${rashi.src}")`,
          } as CSSProperties;
          return <span key={rashi.id} data-rashi={rashi.id} style={style} className="rashi-icon animate-mandala-counter absolute" />;
        })}
      </div>
      {om ? (
        <OmIcon
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ width: omSize, height: omSize }}
        />
      ) : null}
    </div>
  );
}

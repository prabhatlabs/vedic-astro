import { RASHIS, type VargaChart } from "@vedic-astro/shared";
import { GRAHA_SHORT } from "../lib/labels.ts";
import { formatDegreeShort } from "../lib/format.ts";
import type { ChartStyle } from "../lib/northIndian.ts";
import { NORTH_INDIAN_LAYOUT, NORTH_INDIAN_SIZE, rashiForHouse } from "../lib/northIndian.ts";
import { SOUTH_INDIAN_CELL, SOUTH_INDIAN_CELLS, SOUTH_INDIAN_SIZE } from "../lib/southIndian.ts";

type KundliChartProps = {
  title: string;
  chart: VargaChart;
  style: ChartStyle;
};

function rashiIndexOf(chart: VargaChart): number {
  return RASHIS.indexOf(chart.ascendant.rashi);
}

function planetLabel(chart: VargaChart, graha: VargaChart["placements"][number]): string {
  const degree = graha.degree_in_rashi !== undefined ? ` ${formatDegreeShort(graha.degree_in_rashi)}` : "";
  const retro = graha.retrograde ? " R" : "";
  return `${GRAHA_SHORT[graha.graha]}${degree}${retro}`;
}

function NorthChart({ chart }: { chart: VargaChart }) {
  const lagnaIndex = rashiIndexOf(chart);
  return (
    <svg viewBox={`0 0 ${NORTH_INDIAN_SIZE} ${NORTH_INDIAN_SIZE}`} className="h-auto w-full" role="img">
      <rect x="1" y="1" width="398" height="398" className="fill-surface-warm-bg stroke-accent" strokeWidth="2" />
      <polygon points="200,0 400,200 200,400 0,200" fill="none" className="stroke-accent" strokeWidth="1.5" />
      <line x1="0" y1="0" x2="400" y2="400" className="stroke-accent" strokeWidth="1.5" />
      <line x1="400" y1="0" x2="0" y2="400" className="stroke-accent" strokeWidth="1.5" />
      {NORTH_INDIAN_LAYOUT.map((house) => {
        const rashiNumber = rashiForHouse(lagnaIndex, house.house);
        const occupants = chart.placements.filter((placement) => placement.house === house.house);
        return (
          <g key={house.house}>
            <text
              x={house.sign.x}
              y={house.sign.y}
              textAnchor="middle"
              className="fill-secondary-fg"
              fontSize="11"
            >
              {house.house === 1 ? `Asc ${rashiNumber}` : rashiNumber}
            </text>
            {occupants.map((placement, index) => (
              <text
                key={placement.graha}
                x={house.planets.x}
                y={house.planets.y + index * 13}
                textAnchor="middle"
                className="fill-body-fg"
                fontSize="11"
                fontWeight="600"
              >
                {planetLabel(chart, placement)}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

function SouthChart({ chart }: { chart: VargaChart }) {
  const lagnaIndex = rashiIndexOf(chart);
  return (
    <svg viewBox={`0 0 ${SOUTH_INDIAN_SIZE} ${SOUTH_INDIAN_SIZE}`} className="h-auto w-full" role="img">
      <rect x="1" y="1" width="398" height="398" className="fill-surface-warm-bg stroke-accent" strokeWidth="2" />
      {[1, 2, 3].map((step) => (
        <g key={step}>
          <line x1={step * 100} y1="0" x2={step * 100} y2="400" className="stroke-accent" strokeWidth="1.5" />
          <line x1="0" y1={step * 100} x2="400" y2={step * 100} className="stroke-accent" strokeWidth="1.5" />
        </g>
      ))}
      <rect x="100" y="100" width="200" height="200" className="fill-surface-alt-bg stroke-accent" strokeWidth="1.5" />
      {SOUTH_INDIAN_CELLS.map((cell) => {
        const x = cell.col * SOUTH_INDIAN_CELL;
        const y = cell.row * SOUTH_INDIAN_CELL;
        const occupants = chart.placements.filter(
          (placement) => RASHIS.indexOf(placement.rashi) === cell.rashiIndex,
        );
        const isLagna = cell.rashiIndex === lagnaIndex;
        return (
          <g key={cell.rashiIndex}>
            {isLagna ? (
              <line x1={x + 8} y1={y + 8} x2={x + 28} y2={y + 28} className="stroke-primary-text" strokeWidth="1.5" />
            ) : null}
            <text x={x + 8} y={y + 16} className="fill-secondary-fg" fontSize="10">
              {cell.rashiIndex + 1}
              {isLagna ? " Asc" : ""}
            </text>
            {occupants.map((placement, index) => (
              <text
                key={placement.graha}
                x={x + 50}
                y={y + 38 + index * 12}
                textAnchor="middle"
                className="fill-body-fg"
                fontSize="10"
                fontWeight="600"
              >
                {planetLabel(chart, placement)}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function KundliChart({ title, chart, style }: KundliChartProps) {
  return (
    <figure className="rounded-2xl border border-secondary-border bg-surface-alt-bg p-3">
      <figcaption className="mb-3 text-center font-display text-xl text-primary-text">{title}</figcaption>
      {style === "north" ? <NorthChart chart={chart} /> : <SouthChart chart={chart} />}
    </figure>
  );
}

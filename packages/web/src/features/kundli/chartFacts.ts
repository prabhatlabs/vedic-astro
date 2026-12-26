import type { ChartResult, DashaPeriod, Graha, HouseAnalysisEntry, Rashi } from "@vedic-astro/shared";
import { GRAHA_LABEL, RASHI_LABEL } from "../../lib/labels.ts";

export function houseAnalysis(chart: ChartResult, house: number): HouseAnalysisEntry | null {
  return chart.house_analysis.houses.find((entry) => entry.house === house) ?? null;
}

export function houseOccupants(chart: ChartResult, house: number): Graha[] {
  return (chart.charts.D1?.placements ?? [])
    .filter((placement) => placement.house === house)
    .map((placement) => placement.graha);
}

export function grahaPlacement(chart: ChartResult, graha: Graha) {
  const position = chart.grahas.find((item) => item.graha === graha) ?? null;
  const house = chart.charts.D1?.placements.find((placement) => placement.graha === graha)?.house ?? null;
  return position ? { ...position, house } : null;
}

export function currentMahadasha(chart: ChartResult): DashaPeriod | null {
  return chart.dashas.mahadashas.find((period) => period.current) ?? chart.dashas.mahadashas[0] ?? null;
}

export function currentAntardasha(chart: ChartResult): DashaPeriod | null {
  return currentMahadasha(chart)?.antardashas?.find((period) => period.current) ?? null;
}

export function upcomingMahadashas(chart: ChartResult, count = 3): DashaPeriod[] {
  const currentIndex = chart.dashas.mahadashas.findIndex((period) => period.current);
  const start = Math.max(currentIndex, 0);
  return chart.dashas.mahadashas.slice(start, start + count);
}

export function houseFromRashi(from: Rashi, to: Rashi, rashis: readonly Rashi[]): number {
  const fromIndex = rashis.indexOf(from);
  const toIndex = rashis.indexOf(to);
  if (fromIndex < 0 || toIndex < 0) return 0;
  return ((toIndex - fromIndex + 12) % 12) + 1;
}

export function formatOccupants(occupants: Graha[]): string {
  return occupants.length > 0 ? occupants.map((graha) => GRAHA_LABEL[graha]).join(", ") : "None";
}

export function formatHouseSummary(chart: ChartResult, house: number): string {
  const analysis = houseAnalysis(chart, house);
  if (!analysis) return "Not available";
  return `${RASHI_LABEL[analysis.rashi]} · lord ${GRAHA_LABEL[analysis.rashi_lord]} in house ${analysis.lord_house}`;
}

export function formatDashaFocus(chart: ChartResult): string {
  const maha = currentMahadasha(chart);
  const antar = currentAntardasha(chart);
  if (!maha) return "Not available";
  return antar ? `${GRAHA_LABEL[maha.lord]} / ${GRAHA_LABEL[antar.lord]}` : GRAHA_LABEL[maha.lord];
}

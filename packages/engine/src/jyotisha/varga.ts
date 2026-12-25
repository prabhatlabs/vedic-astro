import { IMPLEMENTED_VARGAS } from "../constants.ts";
import { normalizeLongitude } from "../math/angles.ts";
import type { ChartPlacement, GrahaPosition, LagnaPosition, Rashi, VargaChart, VargaId } from "@vedic-astro/shared";
import { wholeSignHouse } from "./bhava.ts";
import { isOddRashi, rashiFromIndex, rashiFromLongitude, rashiModality } from "./rashi.ts";

function partIndex(degreeInRashi: number, divisions: number): number {
  const span = 30 / divisions;
  return Math.min(divisions - 1, Math.floor(degreeInRashi / span));
}

function rashiElement(index: number): "fire" | "earth" | "air" | "water" {
  const mod = ((index % 12) + 12) % 12 % 4;
  if (mod === 0) return "fire";
  if (mod === 1) return "earth";
  if (mod === 2) return "air";
  return "water";
}

function d30RashiIndex(rashiIndex: number, degreeInRashi: number): number {
  if (isOddRashi(rashiIndex)) {
    if (degreeInRashi < 5) return 0;
    if (degreeInRashi < 10) return 10;
    if (degreeInRashi < 18) return 8;
    if (degreeInRashi < 25) return 2;
    return 6;
  }
  if (degreeInRashi < 5) return 1;
  if (degreeInRashi < 12) return 5;
  if (degreeInRashi < 20) return 11;
  if (degreeInRashi < 25) return 9;
  return 7;
}

export function vargaRashiIndex(longitude: number, varga: VargaId): number {
  const { rashi_index, degree_in_rashi } = rashiFromLongitude(longitude);

  switch (varga) {
    case "D1":
      return rashi_index;
    case "D2": {
      const firstHalf = degree_in_rashi < 15;
      if (isOddRashi(rashi_index)) {
        return firstHalf ? 4 : 3;
      }
      return firstHalf ? 3 : 4;
    }
    case "D3": {
      const part = partIndex(degree_in_rashi, 3);
      return (rashi_index + part * 4) % 12;
    }
    case "D4": {
      const part = partIndex(degree_in_rashi, 4);
      return (rashi_index + part * 3) % 12;
    }
    case "D7": {
      const part = partIndex(degree_in_rashi, 7);
      const start = isOddRashi(rashi_index) ? rashi_index : (rashi_index + 6) % 12;
      return (start + part) % 12;
    }
    case "D9": {
      const part = partIndex(degree_in_rashi, 9);
      const modality = rashiModality(rashi_index);
      const start =
        modality === "movable" ? rashi_index : modality === "fixed" ? (rashi_index + 8) % 12 : (rashi_index + 4) % 12;
      return (start + part) % 12;
    }
    case "D10": {
      const part = partIndex(degree_in_rashi, 10);
      const start = isOddRashi(rashi_index) ? rashi_index : (rashi_index + 8) % 12;
      return (start + part) % 12;
    }
    case "D12": {
      const part = partIndex(degree_in_rashi, 12);
      return (rashi_index + part) % 12;
    }
    case "D16": {
      const part = partIndex(degree_in_rashi, 16);
      const modality = rashiModality(rashi_index);
      const start = modality === "movable" ? 0 : modality === "fixed" ? 4 : 8;
      return (start + part) % 12;
    }
    case "D20": {
      const part = partIndex(degree_in_rashi, 20);
      const modality = rashiModality(rashi_index);
      const start = modality === "movable" ? 0 : modality === "fixed" ? 8 : 4;
      return (start + part) % 12;
    }
    case "D24": {
      const part = partIndex(degree_in_rashi, 24);
      const start = isOddRashi(rashi_index) ? 4 : 3;
      return (start + part) % 12;
    }
    case "D27": {
      const part = partIndex(degree_in_rashi, 27);
      const element = rashiElement(rashi_index);
      const start = element === "fire" ? 0 : element === "earth" ? 3 : element === "air" ? 6 : 9;
      return (start + part) % 12;
    }
    case "D30":
      return d30RashiIndex(rashi_index, degree_in_rashi);
    case "D40": {
      const part = partIndex(degree_in_rashi, 40);
      const start = isOddRashi(rashi_index) ? 0 : 6;
      return (start + part) % 12;
    }
    case "D45": {
      const part = partIndex(degree_in_rashi, 45);
      const modality = rashiModality(rashi_index);
      const start = modality === "movable" ? 0 : modality === "fixed" ? 4 : 8;
      return (start + part) % 12;
    }
    case "D60": {
      const part = partIndex(degree_in_rashi, 60);
      return isOddRashi(rashi_index) ? (rashi_index + part) % 12 : (rashi_index - part + 120) % 12;
    }
  }
}

export function buildVargaChart(
  varga: VargaId,
  grahas: GrahaPosition[],
  lagna: LagnaPosition,
): VargaChart {
  const lagnaRashiIndex = vargaRashiIndex(lagna.longitude, varga);
  const lagnaRashi = rashiFromIndex(lagnaRashiIndex);
  const placements: ChartPlacement[] = grahas.map((graha) => {
    const rashiIndex = vargaRashiIndex(graha.longitude, varga);
    const placement: ChartPlacement = {
      graha: graha.graha,
      rashi: rashiFromIndex(rashiIndex),
      house: wholeSignHouse(rashiIndex, lagnaRashiIndex),
      retrograde: graha.retrograde,
    };
    if (varga === "D1") {
      placement.longitude = graha.longitude;
      placement.degree_in_rashi = graha.degree_in_rashi;
      placement.nakshatra = graha.nakshatra;
      placement.pada = graha.pada;
    }
    return placement;
  });

  const chart: VargaChart = {
    chart: varga,
    chart_type: varga === "D1" ? "rashi" : "varga",
    method: "parashari",
    ascendant: {
      rashi: lagnaRashi,
    },
    placements,
  };

  if (varga === "D1") {
    chart.ascendant.degree_in_rashi = lagna.degree_in_rashi;
  }

  return chart;
}

export function buildAllVargas(grahas: GrahaPosition[], lagna: LagnaPosition): Record<VargaId, VargaChart> {
  const charts = {} as Record<VargaId, VargaChart>;
  for (const varga of IMPLEMENTED_VARGAS) {
    charts[varga] = buildVargaChart(varga, grahas, lagna);
  }
  return charts;
}

export function mappedLongitudeForTest(longitude: number, varga: VargaId): Rashi {
  return rashiFromIndex(vargaRashiIndex(normalizeLongitude(longitude), varga));
}

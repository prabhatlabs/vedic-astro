import type { ClassicalGraha, DashaPeriod, Graha, GuideTiming, Rashi, VargaId } from "@vedic-astro/shared";
import { RASHI_LORDS, RASHI_ORDER } from "../knowledge/rashis.ts";
import { grahaInHouse, houseInfo, type ChartAnalysis } from "../reading.ts";

export type Band = "strong" | "mixed" | "effort";

const YEAR_MS = 365.25 * 86_400_000;
const BENEFICS: readonly Graha[] = ["Guru", "Shukra", "Budha", "Chandra"];
const GOOD_HOUSES = [1, 4, 5, 7, 9, 10, 11];
const HARD_HOUSES = [6, 8, 12];
const EXALTED: Record<ClassicalGraha, Rashi> = {
  Surya: "Mesha",
  Chandra: "Vrishabha",
  Mangala: "Makara",
  Budha: "Kanya",
  Guru: "Karka",
  Shukra: "Meena",
  Shani: "Tula",
};

export function isNode(graha: Graha): graha is "Rahu" | "Ketu" {
  return graha === "Rahu" || graha === "Ketu";
}

export function band(score: number): Band {
  if (score >= 0.6) return "strong";
  if (score <= -1) return "effort";
  return "mixed";
}

export function pick<T>(value: Band, options: Record<Band, T>): T {
  return options[value];
}

export function blend(...parts: Array<[score: number, weight: number]>): number {
  const total = parts.reduce((sum, [, weight]) => sum + weight, 0);
  return parts.reduce((sum, [score, weight]) => sum + score * weight, 0) / total;
}

export type Window = { maha: Graha; lord: Graha; start: string; end: string; score: number };

export type WindowQuery = {
  houses: readonly number[];
  karakas?: readonly Graha[];
  minAge: number;
  maxAge: number;
  horizonYears?: number;
  count?: number;
  /** How much the period ruler's general favourability matters. */
  quality?: number;
};

export class Scorer {
  readonly now: number;
  readonly birth: number;
  private readonly planets = new Map<Graha, number>();
  private readonly balaMean: number;

  constructor(readonly a: ChartAnalysis, evaluationUtc: string) {
    this.now = Date.parse(evaluationUtc);
    this.birth = Date.parse(a.chart.birth_input.utc_datetime);
    const balas = a.chart.strengths.bhava_bala.houses;
    this.balaMean = balas.length ? balas.reduce((sum, item) => sum + item.total, 0) / balas.length : 0;
  }

  get age(): number {
    return (this.now - this.birth) / YEAR_MS;
  }

  at(graha: Graha) {
    return grahaInHouse(this.a, graha);
  }

  house(n: number) {
    return houseInfo(this.a, n);
  }

  lord(n: number): ClassicalGraha {
    return this.house(n).lord;
  }

  aspects(graha: Graha, rashi: Rashi): boolean {
    return this.a.chart.aspects.some((item) => item.source_graha === graha && item.target_rashi === rashi);
  }

  /** Whether a planet occupies or aspects a house. */
  influences(graha: Graha, n: number): boolean {
    return this.at(graha).house === n || this.aspects(graha, this.house(n).rashi);
  }

  /** Conjunction, mutual aspect or exchange between two planets. */
  linked(x: Graha, y: Graha): boolean {
    if (x === y) return false;
    const p = this.at(x);
    const q = this.at(y);
    return (
      p.house === q.house ||
      (this.aspects(x, q.rashi) && this.aspects(y, p.rashi)) ||
      (p.signLord === y && q.signLord === x)
    );
  }

  /** Whether the rulers of two houses are connected. */
  housesLinked(m: number, n: number): boolean {
    const x = this.lord(m);
    const y = this.lord(n);
    return this.at(x).house === n || this.at(y).house === m || this.linked(x, y);
  }

  planet(graha: Graha): number {
    const cached = this.planets.get(graha);
    if (cached !== undefined) return cached;
    const info = this.at(graha);
    let score = -0.5;
    if (info.dignity.includes("uchcha")) score += 2;
    else if (info.dignity.includes("moolatrikona") || info.dignity.includes("swakshetra")) score += 1.5;
    if (info.dignity.includes("neecha")) score -= 2;
    if (info.dignity.length === 0) {
      const relation = this.a.chart.planetary_conditions.find((item) => item.graha === graha)?.panchadha_relation;
      if (relation === "adhi_mitra") score += 0.75;
      else if (relation === "mitra") score += 0.4;
      else if (relation === "shatru") score -= 0.4;
      else if (relation === "adhi_shatru") score -= 0.75;
    }
    if (GOOD_HOUSES.includes(info.house)) score += 0.75;
    else if (HARD_HOUSES.includes(info.house)) score -= info.house === 6 && !BENEFICS.includes(graha) ? 0 : 1;
    if (info.combust) score -= 1;
    if (info.strengthRatio !== null) score += Math.max(-1, Math.min(1, (info.strengthRatio - 1.2) * 3));
    if (graha !== "Guru" && this.aspects("Guru", info.rashi)) score += 0.5;
    if (isNode(graha)) score += this.planet(info.signLord) * 0.4;
    this.planets.set(graha, score);
    return score;
  }

  houseScore(n: number): number {
    const info = this.house(n);
    let score = this.planet(info.lord) * 0.8 + ([3, 6, 10, 11].includes(n) ? -0.3 : 0.15);
    for (const occupant of info.occupants) {
      if (occupant === info.lord) score += 0.75;
      else if (BENEFICS.includes(occupant)) score += occupant === "Guru" ? 1 : 0.6;
      else if ([3, 6, 11].includes(n)) score += 0.5;
      else score -= occupant === "Surya" ? 0.2 : 0.8;
    }
    if (this.aspects("Guru", info.rashi)) score += 0.75;
    if (this.aspects("Shani", info.rashi) && info.lord !== "Shani") score -= 0.4;
    if (this.aspects("Mangala", info.rashi) && info.lord !== "Mangala" && ![3, 6, 10, 11].includes(n)) score -= 0.3;
    const bala = this.a.chart.strengths.bhava_bala.houses.find((item) => item.house === n);
    if (bala && this.balaMean > 0) score += Math.max(-0.75, Math.min(0.75, (bala.total / this.balaMean - 1) * 4));
    return score;
  }

  /** Support from a divisional chart for the given planets; 0 when unavailable. */
  varga(id: VargaId, grahas: readonly Graha[]): number {
    const chart = this.a.chart.charts[id];
    if (!chart) return 0;
    const scores: number[] = [];
    for (const graha of new Set(grahas)) {
      if (isNode(graha)) continue;
      const placement = chart.placements.find((item) => item.graha === graha);
      if (!placement) continue;
      const exalted = RASHI_ORDER.indexOf(EXALTED[graha]);
      const index = RASHI_ORDER.indexOf(placement.rashi);
      let score = -0.3;
      if (index === exalted) score += 1.5;
      else if (index === (exalted + 6) % 12) score -= 1.5;
      else if (RASHI_LORDS[placement.rashi] === graha) score += 1;
      if ([1, 4, 5, 7, 9, 10].includes(placement.house)) score += 0.75;
      else if (HARD_HOUSES.includes(placement.house)) score -= 0.75;
      scores.push(score);
    }
    return scores.length ? scores.reduce((x, y) => x + y, 0) / scores.length : 0;
  }

  /** How favourable a period ruled by this planet tends to be. */
  period(graha: Graha): number {
    const info = this.at(graha);
    const role = isNode(graha) ? this.at(info.signLord).role : info.role;
    const weight = { yogakaraka: 1.25, benefic: 0.75, neutral: 0, malefic: -1 }[role];
    return this.planet(graha) + weight * (isNode(graha) ? 0.5 : 1);
  }

  relevance(graha: Graha, houses: readonly number[], karakas: readonly Graha[] = []): number {
    const info = this.at(graha);
    let score = karakas.includes(graha) ? 1 : 0;
    houses.forEach((n, index) => {
      const weight = index === 0 ? 1.5 : 1;
      if (info.lordships.includes(n)) score += 1.5 * weight;
      if (info.house === n) score += 1.25 * weight;
      else if (this.aspects(graha, this.house(n).rashi)) score += 0.4 * weight;
    });
    if (isNode(graha)) score += this.relevance(info.signLord, houses) * 0.6;
    return score;
  }

  /** Best upcoming sub-periods for a topic, in date order. */
  windows(query: WindowQuery): Window[] {
    const from = Math.max(this.now, this.birth + query.minAge * YEAR_MS);
    const to = Math.min(this.birth + query.maxAge * YEAR_MS, from + (query.horizonYears ?? 12) * YEAR_MS);
    if (!(to > from)) return [];
    const candidates: Window[] = [];
    for (const maha of this.a.chart.dashas.mahadashas) {
      const outer = this.relevance(maha.lord, query.houses, query.karakas) * 0.4;
      for (const sub of maha.antardashas ?? []) {
        const start = Math.max(Date.parse(sub.start), from);
        const end = Math.min(Date.parse(sub.end), to);
        if (!(end - start > YEAR_MS / 6)) continue;
        const score =
          this.relevance(sub.lord, query.houses, query.karakas) + outer + this.period(sub.lord) * (query.quality ?? 0.5);
        candidates.push({
          maha: maha.lord,
          lord: sub.lord,
          start: new Date(start).toISOString(),
          end: new Date(end).toISOString(),
          score,
        });
      }
    }
    const ranked = [...candidates].sort((x, y) => y.score - x.score);
    const chosen = ranked.filter((item) => item.score >= 1.5).slice(0, query.count ?? 2);
    return (chosen.length ? chosen : ranked.slice(0, 1)).sort((x, y) => x.start.localeCompare(y.start));
  }

  timing(windows: readonly Window[], label: string): GuideTiming[] {
    const merged: GuideTiming[] = [];
    for (const { start, end } of windows) {
      const last = merged[merged.length - 1];
      if (last && Date.parse(start) - Date.parse(last.end) < 86_400_000) last.end = end;
      else merged.push({ label, start, end });
    }
    return merged;
  }

  hardestPhase(): DashaPeriod | null {
    const all = this.a.chart.dashas.mahadashas;
    const limit = this.birth + 80 * YEAR_MS;
    const floor = this.birth + 10 * YEAR_MS;
    const inRange = all.filter((item) => Date.parse(item.start) < limit && Date.parse(item.end) > floor);
    const ahead = inRange.filter((item) => Date.parse(item.end) > this.now);
    const pool = ahead.length ? ahead : inRange.length ? inRange : all;
    return [...pool].sort((x, y) => this.period(x.lord) - this.period(y.lord))[0] ?? null;
  }

  describePlanet(graha: Graha): string {
    const info = this.at(graha);
    const notes = [...info.dignity, ...(info.combust ? ["combust"] : [])];
    return `${graha} in ${info.rashi}, house ${info.house}${notes.length ? ` (${notes.join(", ")})` : ""}, score ${this.planet(graha).toFixed(1)}`;
  }

  describeHouse(n: number): string {
    const info = this.house(n);
    const occupants = info.occupants.length ? info.occupants.join(", ") : "empty";
    return `House ${n} (${info.rashi}; ${occupants}), score ${this.houseScore(n).toFixed(1)}; lord ${this.describePlanet(info.lord)}`;
  }

  describeVarga(id: VargaId, grahas: readonly Graha[]): string {
    return `${id} support for ${[...new Set(grahas)].join(", ")}: ${this.varga(id, grahas).toFixed(1)}`;
  }

  describeWindows(windows: readonly Window[]): string[] {
    return windows.map((item) => `Timing: ${item.maha}/${item.lord} antardasha from ${item.start.slice(0, 10)}`);
  }
}

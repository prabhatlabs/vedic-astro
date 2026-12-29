import type { Graha, GuideReading, HoroscopePeriod, InsightGuide, PeriodTransitResult, TransitGraha } from "@vedic-astro/shared";
import { PLANET_TRAITS } from "../knowledge/guide/traits.ts";
import type { ChartAnalysis } from "../reading.ts";
import { GUIDE_DISCLAIMER } from "./personality.ts";

/** Traditional favourable transit houses counted from the natal Moon. */
const FAVOURABLE: Record<Graha, number[]> = {
  Surya: [3, 6, 10, 11],
  Chandra: [1, 3, 6, 7, 10, 11],
  Mangala: [3, 6, 11],
  Budha: [2, 4, 6, 8, 10, 11],
  Guru: [2, 5, 7, 9, 11],
  Shukra: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  Shani: [3, 6, 11],
  Rahu: [3, 6, 11],
  Ketu: [3, 6, 11],
};

const FOCUS: Record<number, string> = {
  1: "yourself and your own needs",
  2: "family, savings and the way you speak",
  3: "fresh effort, courage and communication",
  4: "home and peace of mind",
  5: "creativity, romance and learning",
  6: "clearing pending work and looking after your health",
  7: "partnerships and time with others",
  8: "rest, privacy and handling surprises calmly",
  9: "learning, faith and long-term plans",
  10: "work and responsibilities",
  11: "gains, friends and hopes",
  12: "rest, expenses and letting go",
};

const SPAN: Record<HoroscopePeriod, string> = { daily: "today", weekly: "this week", monthly: "this month", yearly: "this year" };

const LEAD: Record<HoroscopePeriod, Graha> = { daily: "Chandra", weekly: "Chandra", monthly: "Surya", yearly: "Guru" };

type Topic = { id: string; title: string; fast: Graha[]; slow: Graha[]; good: string; mid: string; low: string };

const TOPICS: Topic[] = [
  { id: "work", title: "Work", fast: ["Surya", "Mangala", "Budha"], slow: ["Guru", "Shani"], good: "Effort at work is likely to be noticed. Take the initiative on something that matters.", mid: "Work moves at an even pace. Focus on finishing what is already on your plate.", low: "Work may feel slower or more demanding. Be patient, double-check details and avoid clashes with seniors." },
  { id: "money", title: "Money", fast: ["Budha", "Guru", "Shukra"], slow: ["Guru", "Rahu"], good: "Conditions favour income and sensible gains. It is a good time to plan savings.", mid: "Finances look steady. Stick to your budget and things should stay balanced.", low: "Expenses may run high. Postpone risky purchases and keep track of spending." },
  { id: "love", title: "Love and family", fast: ["Shukra", "Chandra"], slow: ["Guru", "Shukra"], good: "Warmth comes easily in relationships. Make time for the people you care about.", mid: "Relationships are calm. Small acts of attention will keep them that way.", low: "Misunderstandings are more likely. Listen first and give loved ones some space." },
  { id: "health", title: "Wellbeing", fast: ["Surya", "Chandra", "Mangala"], slow: ["Shani", "Guru"], good: "Your energy should hold up well. Enjoy some activity and time outdoors.", mid: "Keep a regular routine and your energy should stay even.", low: "You may tire more easily. Rest properly and do not ignore how your body feels." },
];

function share(grahas: readonly TransitGraha[], keys: readonly Graha[]): number {
  let hits = 0;
  let count = 0;
  for (const key of keys) {
    for (const g of grahas) {
      if (g.graha !== key) continue;
      count++;
      if (FAVOURABLE[key].includes(g.house_from_moon)) hits++;
    }
  }
  return count ? hits / count : 0.5;
}

export function buildHoroscopeGuide(a: ChartAnalysis, period: HoroscopePeriod, transits?: PeriodTransitResult): InsightGuide {
  const span = SPAN[period];
  const snapshots = transits?.snapshots ?? (a.chart.transits ? [{ label: "start", evaluation_utc: a.chart.transits.evaluation_utc, grahas: a.chart.transits.grahas }] : []);
  const phase = a.currentAntardasha ?? a.currentMahadasha;
  const background: GuideReading[] = phase
    ? [{ id: "background", title: "The bigger picture", body: `In the background, this chapter of your life emphasises ${PLANET_TRAITS[phase.lord].theme}. ${PLANET_TRAITS[phase.lord].remedy}` }]
    : [];
  if (!snapshots.length) {
    return { headline: `Your outlook for ${span}`, intro: "A detailed outlook is not available right now.", readings: background, categories: [], disclaimer: GUIDE_DISCLAIMER };
  }

  const all = snapshots.flatMap((item) => item.grahas);
  const lead = (index: number) => snapshots[index]!.grahas.find((g) => g.graha === LEAD[period])?.house_from_moon ?? 1;
  const first = lead(0);
  const last = lead(snapshots.length - 1);

  const values = TOPICS.map((topic) =>
    share(all, period === "yearly" ? topic.slow : period === "monthly" ? topic.fast : [...topic.fast, "Chandra"]),
  );
  const overall = values.reduce((sum, value) => sum + value, 0) / values.length;
  const readings: GuideReading[] = TOPICS.map((topic, index) => {
    const value = values[index]!;
    return { id: topic.id, title: topic.title, body: value >= 0.6 ? topic.good : value >= 0.34 ? topic.mid : topic.low };
  });
  if (first !== last) {
    readings.push({ id: "later", title: `Later ${period === "weekly" ? "in the week" : period === "monthly" ? "in the month" : "in the year"}`, body: `As time moves on, attention shifts towards ${FOCUS[last]}.` });
  }

  return {
    headline: overall >= 0.55 ? `A bright, supportive ${span.replace("this ", "").replace("today", "day")} ahead` : overall >= 0.35 ? "A steady stretch with some good openings" : "A time to slow down and move carefully",
    intro: `${span.charAt(0).toUpperCase()}${span.slice(1)}, the focus is on ${FOCUS[first]}.`,
    readings: [...readings, ...background],
    categories: [],
    disclaimer: GUIDE_DISCLAIMER,
  };
}

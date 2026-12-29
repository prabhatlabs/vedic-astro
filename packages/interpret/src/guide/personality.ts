import type { GuideReading } from "@vedic-astro/shared";
import {
  BIRTH_STAR_READINGS,
  DAY_QUALITY_READINGS,
  HALF_DAY_READINGS,
  LUNAR_DAY_READINGS,
  WEEKDAY_READINGS,
} from "../knowledge/guide/personality.ts";
import { PLANET_TRAITS, SIGN_TRAITS } from "../knowledge/guide/traits.ts";
import { tithiProfile } from "../knowledge/panchanga.ts";
import type { ChartAnalysis } from "../reading.ts";

export const GUIDE_DISCLAIMER =
  "These readings describe traditional tendencies for reflection. They are not certainties and do not replace medical, financial or legal advice.";

export function personalityIntro(a: ChartAnalysis): { headline: string; intro: string } {
  const sign = SIGN_TRAITS[a.lagnaRashi];
  return {
    headline: sign.headline,
    intro: `${sign.self} At heart you tend to be ${PLANET_TRAITS[a.lagnaLord].self}. Here is what the day and time of your birth suggest about your character.`,
  };
}

export function personalityReadings(a: ChartAnalysis): GuideReading[] {
  const { vara, nakshatra, tithi, karana, yoga } = a.chart.panchanga;
  const weekday = WEEKDAY_READINGS[vara.weekday_index] ?? WEEKDAY_READINGS[0]!;
  const lunar = tithiProfile(tithi.number)?.name ?? tithi.name;
  const readings: Array<GuideReading | null> = [
    { id: "nature", title: "Your basic nature", label: `Based on your birth weekday (${weekday.day})`, body: weekday.body },
    { id: "values", title: "Your character and values", label: `Based on your birth star (${nakshatra.nakshatra})`, body: BIRTH_STAR_READINGS[nakshatra.nakshatra] },
    entry("principles", "Your principles", `Based on your lunar day (${lunar})`, LUNAR_DAY_READINGS[lunar]),
    entry("habits", "Your habits", `Based on your birth half-day (${karana.name})`, HALF_DAY_READINGS[karana.name]),
    entry("interests", "Your interests", `Based on your birth-day quality (${yoga.name})`, DAY_QUALITY_READINGS[yoga.name]),
  ];
  return readings.filter((item): item is GuideReading => item !== null);
}

function entry(id: string, title: string, label: string, body: string | undefined): GuideReading | null {
  return body ? { id, title, label, body } : null;
}

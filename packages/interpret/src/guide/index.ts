import type { InsightGuide } from "@vedic-astro/shared";
import type { ChartAnalysis } from "../reading.ts";
import { buildCategories, type GuideInputs } from "./answers.ts";
import { GUIDE_DISCLAIMER, personalityIntro, personalityReadings } from "./personality.ts";
import { Scorer } from "./scoring.ts";

export { buildHoroscopeGuide } from "./horoscope.ts";

export function buildLifeGuide(a: ChartAnalysis, evaluationUtc: string, inputs: GuideInputs): InsightGuide {
  return {
    ...personalityIntro(a),
    readings: personalityReadings(a),
    categories: buildCategories(new Scorer(a, evaluationUtc), inputs),
    disclaimer: GUIDE_DISCLAIMER,
  };
}

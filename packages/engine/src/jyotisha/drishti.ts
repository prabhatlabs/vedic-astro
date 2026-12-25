import type { Aspect, Graha, GrahaPosition } from "@vedic-astro/shared";
import { rashiFromIndex } from "./rashi.ts";

const ASPECTS: Record<Graha, Array<{ offset: number; aspect_type: Aspect["aspect_type"] }>> = {
  Surya: [{ offset: 6, aspect_type: "seventh" }],
  Chandra: [{ offset: 6, aspect_type: "seventh" }],
  Budha: [{ offset: 6, aspect_type: "seventh" }],
  Shukra: [{ offset: 6, aspect_type: "seventh" }],
  Mangala: [
    { offset: 3, aspect_type: "fourth" },
    { offset: 6, aspect_type: "seventh" },
    { offset: 7, aspect_type: "eighth" },
  ],
  Guru: [
    { offset: 4, aspect_type: "fifth" },
    { offset: 6, aspect_type: "seventh" },
    { offset: 8, aspect_type: "ninth" },
  ],
  Shani: [
    { offset: 2, aspect_type: "third" },
    { offset: 6, aspect_type: "seventh" },
    { offset: 9, aspect_type: "tenth" },
  ],
  Rahu: [
    { offset: 4, aspect_type: "fifth" },
    { offset: 6, aspect_type: "seventh" },
    { offset: 8, aspect_type: "ninth" },
  ],
  Ketu: [
    { offset: 4, aspect_type: "fifth" },
    { offset: 6, aspect_type: "seventh" },
    { offset: 8, aspect_type: "ninth" },
  ],
};

export function calculateDrishti(grahas: GrahaPosition[]): Aspect[] {
  const aspects: Aspect[] = [];
  for (const graha of grahas) {
    for (const rule of ASPECTS[graha.graha]) {
      aspects.push({
        source_graha: graha.graha,
        target_rashi: rashiFromIndex(graha.rashi_index + rule.offset),
        aspect_type: rule.aspect_type,
        strength: "full",
        rule_system: "parashari",
        rule_version: "1",
      });
    }
  }
  return aspects;
}

export function sripatiDrishtiValue(drishtiKendra: number): number {
  const angle = ((drishtiKendra % 360) + 360) % 360;
  if (angle < 30 || angle >= 300) return 0;
  if (angle < 60) return (angle - 30) / 2;
  if (angle < 90) return (angle - 60) / 2 + 15;
  if (angle < 120) return (120 - angle) / 2 + 30;
  if (angle < 150) return 150 - angle;
  if (angle < 180) return (angle - 150) * 2;
  return (300 - angle) / 2;
}

export function sripatiDrishtiOn(aspecting: GrahaPosition, targetLongitude: number): number {
  const kendra = ((targetLongitude - aspecting.longitude) % 360 + 360) % 360;
  let value = sripatiDrishtiValue(kendra);
  if (aspecting.graha === "Mangala" && ((kendra >= 90 && kendra < 120) || (kendra >= 210 && kendra < 240))) {
    value += 15;
  }
  if (aspecting.graha === "Guru" && ((kendra >= 120 && kendra < 150) || (kendra >= 240 && kendra < 270))) {
    value += 30;
  }
  if (aspecting.graha === "Shani" && ((kendra >= 60 && kendra < 90) || (kendra >= 270 && kendra < 300))) {
    value += 45;
  }
  return Math.min(60, value);
}

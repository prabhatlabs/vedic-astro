import {
  NAKSHATRA_SPAN,
  SAVANA_DAYS_PER_YEAR,
  VIMSHOTTARI_LORDS,
  VIMSHOTTARI_YEARS,
} from "../constants.ts";
import { normalizeLongitude } from "../math/angles.ts";
import type { DashaPeriod, Graha, GrahaPosition, Nakshatra } from "@vedic-astro/shared";
import { nakshatraPada } from "./nakshatra.ts";

function lordYears(lord: Graha): number {
  return VIMSHOTTARI_YEARS[lord as keyof typeof VIMSHOTTARI_YEARS];
}

function nextLord(lord: Graha): Graha {
  const index = VIMSHOTTARI_LORDS.indexOf(lord as (typeof VIMSHOTTARI_LORDS)[number]);
  const next = VIMSHOTTARI_LORDS[(index + 1) % 9];
  if (!next) {
    throw new Error(`Unknown dasha lord ${lord}`);
  }
  return next;
}

function addDays(utcIso: string, days: number): string {
  const milliseconds = Math.round(days * 86_400_000);
  return Temporal.Instant.from(utcIso).add({ milliseconds }).toString();
}

function daysBetween(startIso: string, endIso: string): number {
  const start = Temporal.Instant.from(startIso).epochMilliseconds;
  const end = Temporal.Instant.from(endIso).epochMilliseconds;
  return (end - start) / 86_400_000;
}

function isCurrent(start: string, end: string, evaluation: string): boolean {
  const t = Temporal.Instant.from(evaluation);
  return (
    Temporal.Instant.compare(t, Temporal.Instant.from(start)) >= 0 &&
    Temporal.Instant.compare(t, Temporal.Instant.from(end)) < 0
  );
}

function clipPeriod(period: DashaPeriod, birthUtc: string, evaluation: string): DashaPeriod | null {
  if (Temporal.Instant.compare(Temporal.Instant.from(period.end), Temporal.Instant.from(birthUtc)) <= 0) {
    return null;
  }

  const start =
    Temporal.Instant.compare(Temporal.Instant.from(period.start), Temporal.Instant.from(birthUtc)) < 0
      ? birthUtc
      : period.start;

  return {
    ...period,
    start,
    duration_days: daysBetween(start, period.end),
    current: isCurrent(start, period.end, evaluation),
  };
}

function buildPratyantardashas(antardasha: DashaPeriod, evaluation: string): DashaPeriod[] {
  const [mdLord, adLord] = antardasha.id.split(".") as [Graha, Graha];
  const adDays = ((lordYears(mdLord) * lordYears(adLord)) / 120) * SAVANA_DAYS_PER_YEAR;
  const originalAdStart = addDays(antardasha.end, -adDays);
  const periods: DashaPeriod[] = [];
  let cursor = originalAdStart;
  let lord = adLord;

  for (let i = 0; i < 9; i += 1) {
    const duration_days = (adDays * lordYears(lord)) / 120;
    const end = addDays(cursor, duration_days);
    periods.push({
      id: `${antardasha.id}.${lord}`,
      lord,
      level: "pratyantardasha",
      start: cursor,
      end,
      duration_days,
      parent_id: antardasha.id,
      current: isCurrent(cursor, end, evaluation),
    });
    cursor = end;
    lord = nextLord(lord);
  }

  return periods;
}

function buildAntardashas(
  mahadasha: { id: string; lord: Graha; end: string },
  evaluation: string,
): DashaPeriod[] {
  const mdDays = lordYears(mahadasha.lord) * SAVANA_DAYS_PER_YEAR;
  const originalStart = addDays(mahadasha.end, -mdDays);
  const periods: DashaPeriod[] = [];
  let cursor = originalStart;
  let lord = mahadasha.lord;

  for (let i = 0; i < 9; i += 1) {
    const duration_days = ((lordYears(mahadasha.lord) * lordYears(lord)) / 120) * SAVANA_DAYS_PER_YEAR;
    const end = addDays(cursor, duration_days);
    const raw: DashaPeriod = {
      id: `${mahadasha.lord}.${lord}`,
      lord,
      level: "antardasha",
      start: cursor,
      end,
      duration_days,
      parent_id: mahadasha.id,
      current: isCurrent(cursor, end, evaluation),
    };
    periods.push({
      ...raw,
      pratyantardashas: buildPratyantardashas(raw, evaluation),
    });
    cursor = end;
    lord = nextLord(lord);
  }

  return periods;
}

export function calculateVimshottari(
  moon: GrahaPosition,
  birthUtc: string,
  evaluationUtc: string,
): {
  moon_nakshatra: Nakshatra;
  moon_nakshatra_lord: Graha;
  balance_at_birth: { lord: Graha; years: number; days: number };
  evaluation_at: string;
  mahadashas: DashaPeriod[];
} {
  const star = nakshatraPada(moon.longitude);
  const positionInNakshatra = normalizeLongitude(moon.longitude) - star.nakshatra_index * NAKSHATRA_SPAN;
  const remainingFraction = (NAKSHATRA_SPAN - positionInNakshatra) / NAKSHATRA_SPAN;
  const firstLord = star.lord;
  const firstYears = lordYears(firstLord);
  const balanceYears = firstYears * remainingFraction;
  const balanceDays = balanceYears * SAVANA_DAYS_PER_YEAR;
  const elapsedDays = firstYears * SAVANA_DAYS_PER_YEAR - balanceDays;
  const firstStart = addDays(birthUtc, -elapsedDays);

  const mahadashas: DashaPeriod[] = [];
  let cursor = firstStart;
  let lord = firstLord;
  const coverageEnd = addDays(birthUtc, 120 * SAVANA_DAYS_PER_YEAR);

  while (Temporal.Instant.compare(Temporal.Instant.from(cursor), Temporal.Instant.from(coverageEnd)) < 0) {
    const duration_days = lordYears(lord) * SAVANA_DAYS_PER_YEAR;
    const end = addDays(cursor, duration_days);
    const raw: DashaPeriod = {
      id: `${lord}:${cursor}`,
      lord,
      level: "mahadasha",
      start: cursor,
      end,
      duration_days,
      parent_id: null,
      current: isCurrent(cursor, end, evaluationUtc),
      antardashas: buildAntardashas({ id: `${lord}:${cursor}`, lord, end }, evaluationUtc),
    };

    const clipped = clipPeriod(raw, birthUtc, evaluationUtc);
    if (clipped) {
      const antardashas = (raw.antardashas ?? [])
        .map((ad) => {
          const clippedAd = clipPeriod(ad, birthUtc, evaluationUtc);
          if (!clippedAd) {
            return null;
          }
          const pratyantardashas = (ad.pratyantardashas ?? [])
            .map((pd) => clipPeriod(pd, birthUtc, evaluationUtc))
            .filter((pd): pd is DashaPeriod => pd !== null);
          return {
            ...clippedAd,
            pratyantardashas,
          };
        })
        .filter((ad): ad is NonNullable<typeof ad> => ad !== null);

      mahadashas.push({
        ...clipped,
        antardashas,
      });
    }

    cursor = end;
    lord = nextLord(lord);
  }

  return {
    moon_nakshatra: star.nakshatra,
    moon_nakshatra_lord: star.lord,
    balance_at_birth: {
      lord: firstLord,
      years: balanceYears,
      days: balanceDays,
    },
    evaluation_at: evaluationUtc,
    mahadashas,
  };
}

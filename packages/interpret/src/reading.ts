import type {
  ChartResult,
  ClassicalGraha,
  DashaPeriod,
  DignityLabel,
  Graha,
  InsightConfidence,
  InsightDashaReading,
  InsightPlanetReading,
  InsightSubsection,
  Nakshatra,
  Rashi,
} from "@vedic-astro/shared";
import { GRAHA_PROFILES, grahaProfile } from "./knowledge/grahas.ts";
import { houseProfile, ordinal } from "./knowledge/houses.ts";
import { nakshatraProfile } from "./knowledge/nakshatras.ts";
import { RASHI_LORDS, RASHI_ORDER, rashiProfile } from "./knowledge/rashis.ts";

export type FunctionalRole = "yogakaraka" | "benefic" | "malefic" | "neutral";

export type ReadingGraha = {
  graha: Graha;
  rashi: Rashi;
  house: number;
  degreeInRashi: number;
  nakshatra: Nakshatra;
  pada: number;
  retrograde: boolean;
  combust: boolean;
  dignity: DignityLabel[];
  signLord: ClassicalGraha;
  lordships: number[];
  role: FunctionalRole;
  strengthRatio: number | null;
};

export type ReadingHouse = {
  house: number;
  rashi: Rashi;
  lord: ClassicalGraha;
  occupants: Graha[];
};

export type ChartAnalysis = {
  chart: ChartResult;
  lagnaRashi: Rashi;
  lagnaLord: ClassicalGraha;
  lagnaNakshatra: Nakshatra;
  lagnaPada: number;
  lagnaDegree: number;
  grahas: ReadingGraha[];
  grahaByName: Map<Graha, ReadingGraha>;
  houses: ReadingHouse[];
  currentMahadasha: DashaPeriod | null;
  currentAntardasha: DashaPeriod | null;
  currentPratyantardasha: DashaPeriod | null;
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function joinList(items: readonly string[]): string {
  const clean = items.filter((item) => item.trim().length > 0);
  if (clean.length === 0) return "";
  if (clean.length === 1) return clean[0] ?? "";
  if (clean.length === 2) return `${clean[0]} and ${clean[1]}`;
  return `${clean.slice(0, -1).join(", ")}, and ${clean[clean.length - 1]}`;
}

export function withArticle(phrase: string): string {
  const article = /^[aeiou]/i.test(phrase.trim()) ? "an" : "a";
  return `${article} ${phrase}`;
}

export function formatDateHuman(value: string): string {
  const date = new Date(value.length <= 10 ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

function parseTime(value: string | undefined): number {
  if (!value) return Number.NaN;
  return new Date(value).getTime();
}

function periodContains(period: DashaPeriod, timestamp: number): boolean {
  if (Number.isNaN(timestamp)) return false;
  const start = parseTime(period.start);
  const end = parseTime(period.end);
  return !Number.isNaN(start) && !Number.isNaN(end) && timestamp >= start && timestamp <= end;
}

function findCurrentPeriod(periods: readonly DashaPeriod[] | undefined, timestamp: number): DashaPeriod | null {
  if (!periods || periods.length === 0) return null;
  return periods.find((period) => period.current) ?? periods.find((period) => periodContains(period, timestamp)) ?? null;
}

function computeLordships(chart: ChartResult): Map<Graha, number[]> {
  const map = new Map<Graha, number[]>();
  const houses = chart.house_analysis.houses;
  if (houses.length >= 12) {
    for (const entry of houses) {
      const list = map.get(entry.rashi_lord) ?? [];
      list.push(entry.house);
      map.set(entry.rashi_lord, list);
    }
    return map;
  }

  const lagnaIndex = RASHI_ORDER.indexOf(chart.lagna.rashi);
  for (let house = 1; house <= 12; house += 1) {
    const rashi = RASHI_ORDER[(lagnaIndex + house - 1) % 12];
    if (!rashi) continue;
    const lord = RASHI_LORDS[rashi];
    const list = map.get(lord) ?? [];
    list.push(house);
    map.set(lord, list);
  }
  return map;
}

function functionalRole(lordships: readonly number[]): FunctionalRole {
  const ownsKendra = lordships.some((house) => house === 1 || house === 4 || house === 7 || house === 10);
  const ownsTrikona = lordships.some((house) => house === 1 || house === 5 || house === 9);
  const ownsDusthana = lordships.some((house) => house === 6 || house === 8 || house === 12);
  if (ownsKendra && ownsTrikona) return "yogakaraka";
  if (ownsTrikona) return "benefic";
  if (ownsDusthana) return "malefic";
  return "neutral";
}

function roleForGraha(graha: Graha, lordships: readonly number[]): FunctionalRole {
  if (graha === "Rahu" || graha === "Ketu") return "neutral";
  const role = functionalRole(lordships);
  if (role === "yogakaraka" && (graha === "Surya" || graha === "Chandra")) return "benefic";
  return role;
}

export function analyzeChart(chart: ChartResult): ChartAnalysis {
  const lagnaIndex = RASHI_ORDER.indexOf(chart.lagna.rashi);
  const lordshipsMap = computeLordships(chart);
  const d1 = chart.charts.D1;

  const grahas: ReadingGraha[] = chart.grahas.map((position) => {
    const placement = d1?.placements.find((entry) => entry.graha === position.graha);
    const fallbackHouse = ((position.rashi_index - lagnaIndex + 12) % 12) + 1;
    const house = placement?.house ?? fallbackHouse;
    const condition = chart.planetary_conditions.find((entry) => entry.graha === position.graha);
    const shadbala = chart.strengths.shadbala.grahas.find((entry) => entry.graha === position.graha);
    const lordships = [...(lordshipsMap.get(position.graha) ?? [])].sort((a, b) => a - b);
    const ratio = shadbala?.ratio;
    return {
      graha: position.graha,
      rashi: position.rashi,
      house,
      degreeInRashi: position.degree_in_rashi,
      nakshatra: position.nakshatra,
      pada: position.pada,
      retrograde: condition?.retrograde ?? position.retrograde,
      combust: condition?.combust ?? false,
      dignity: condition?.dignity ?? [],
      signLord: condition?.sign_lord ?? RASHI_LORDS[position.rashi],
      lordships,
      role: roleForGraha(position.graha, lordships),
      strengthRatio: typeof ratio === "number" && Number.isFinite(ratio) ? ratio : null,
    };
  });

  const grahaByName = new Map(grahas.map((entry) => [entry.graha, entry]));

  const houses: ReadingHouse[] = [];
  for (let house = 1; house <= 12; house += 1) {
    const entry = chart.house_analysis.houses.find((item) => item.house === house);
    const fallbackRashi = RASHI_ORDER[(lagnaIndex + house - 1) % 12];
    const rashi = entry?.rashi ?? fallbackRashi ?? chart.lagna.rashi;
    houses.push({
      house,
      rashi,
      lord: entry?.rashi_lord ?? RASHI_LORDS[rashi],
      occupants: grahas.filter((item) => item.house === house).map((item) => item.graha),
    });
  }

  const evalMs = parseTime(chart.dashas.evaluation_at);
  const currentMahadasha = findCurrentPeriod(chart.dashas.mahadashas, evalMs);
  const currentAntardasha = findCurrentPeriod(currentMahadasha?.antardashas, evalMs);
  const currentPratyantardasha = findCurrentPeriod(currentAntardasha?.pratyantardashas, evalMs);

  return {
    chart,
    lagnaRashi: chart.lagna.rashi,
    lagnaLord: RASHI_LORDS[chart.lagna.rashi],
    lagnaNakshatra: chart.lagna.nakshatra,
    lagnaPada: chart.lagna.pada,
    lagnaDegree: chart.lagna.degree_in_rashi,
    grahas,
    grahaByName,
    houses,
    currentMahadasha,
    currentAntardasha,
    currentPratyantardasha,
  };
}

export function houseInfo(analysis: ChartAnalysis, house: number): ReadingHouse {
  const info = analysis.houses[house - 1];
  if (!info) throw new Error(`Invalid house ${house}`);
  return info;
}

export function grahaInHouse(analysis: ChartAnalysis, graha: Graha): ReadingGraha {
  const info = analysis.grahaByName.get(graha);
  if (!info) throw new Error(`Missing graha ${graha}`);
  return info;
}

export function lordOfHouse(analysis: ChartAnalysis, house: number): ClassicalGraha {
  return houseInfo(analysis, house).lord;
}

export function grahaPlacementPhrase(analysis: ChartAnalysis, graha: ClassicalGraha): string {
  const info = grahaInHouse(analysis, graha);
  return `${graha} in the ${ordinal(info.house)} house in ${info.rashi} (${rashiProfile(info.rashi).english})`;
}

export function buildLagnaSubsections(analysis: ChartAnalysis): InsightSubsection[] {
  const profile = rashiProfile(analysis.lagnaRashi);
  const lagnaLord = grahaInHouse(analysis, analysis.lagnaLord);
  const tenth = houseInfo(analysis, 10);
  const tenthLord = grahaInHouse(analysis, tenth.lord);
  const seventh = houseInfo(analysis, 7);
  const seventhLord = grahaInHouse(analysis, seventh.lord);
  const lordHouse = houseProfile(lagnaLord.house);

  const dusthanaNote =
    [6, 8, 12].includes(lagnaLord.house)
      ? " Because the Lagna lord occupies a dusthana house, traditional readings emphasise rest, routine, and not carrying every burden alone."
      : "";

  return [
    {
      title: "Personality",
      body: `${profile.personality} With ${analysis.lagnaLord} as the Lagna lord placed in the ${ordinal(lagnaLord.house)} house in ${lagnaLord.rashi}, the sense of self is closely tied to ${lordHouse.focus}.`,
    },
    {
      title: "Physical",
      body: `${profile.physical} The rising sign of ${profile.rashi} (${profile.english}) is ruled by ${profile.lord}, which colours the bearing with ${joinList(profile.keywords)}.`,
    },
    {
      title: "Health",
      body: `${profile.health}${dusthanaNote} Traditional health indications are supportive themes for wellbeing, not a medical diagnosis.`,
    },
    {
      title: "Career",
      body: `${profile.career} The 10th house is ${tenth.rashi} (${rashiProfile(tenth.rashi).english}), ruled by ${tenth.lord}, who sits in the ${ordinal(tenthLord.house)} house in ${tenthLord.rashi}; professional life is therefore coloured by ${houseProfile(tenthLord.house).focus}.`,
    },
    {
      title: "Relationship",
      body: `${profile.relationship} The 7th house is ${seventh.rashi} (${rashiProfile(seventh.rashi).english}), ruled by ${seventh.lord}, placed in the ${ordinal(seventhLord.house)} house in ${seventhLord.rashi}, linking partnership with ${houseProfile(seventhLord.house).focus}.`,
    },
  ];
}

export function buildNakshatraSubsections(analysis: ChartAnalysis): InsightSubsection[] {
  const moon = grahaInHouse(analysis, "Chandra");
  const lagna = analysis.lagnaNakshatra;
  const moonNak = nakshatraProfile(moon.nakshatra);
  const lagnaNak = nakshatraProfile(lagna);
  return [
    {
      title: `Chandra Nakshatra — ${moon.nakshatra}`,
      body: `Chandra occupies ${moon.nakshatra} in pada ${moon.pada}, ruled by ${moonNak.lord}, with deity ${moonNak.deity} and symbol ${moonNak.symbol}. The mind is traditionally described as ${moonNak.traits}.`,
    },
    {
      title: `Lagna Nakshatra — ${lagna}`,
      body: `The rising degree falls in ${lagna} pada ${analysis.lagnaPada}, ruled by ${lagnaNak.lord}, with deity ${lagnaNak.deity} and symbol ${lagnaNak.symbol}. It adds these traits to the outward temperament: ${lagnaNak.traits}.`,
    },
  ];
}

function planetConfidence(info: ReadingGraha): InsightConfidence {
  const debilitated = info.dignity.includes("neecha");
  const weak = info.strengthRatio !== null && info.strengthRatio < 0.8;
  if (info.combust && debilitated) return "low";
  if (weak && (debilitated || info.combust)) return "low";
  if (!debilitated && !info.combust && info.role !== "malefic") return "high";
  return "moderate";
}

export function buildPlanetReadingText(analysis: ChartAnalysis, info: ReadingGraha): string {
  const g = grahaProfile(info.graha);
  const r = rashiProfile(info.rashi);
  const h = houseProfile(info.house);
  const parts: string[] = [];

  parts.push(
    `${g.sanskrit} (${g.english}) occupies the ${ordinal(info.house)} house in ${r.rashi} (${r.english}), at ${info.degreeInRashi.toFixed(2)}°${info.retrograde ? " retrograde" : ""}.`,
  );
  parts.push(
    `${g.sanskrit} is the karaka of ${g.karaka}. In the ${ordinal(info.house)} house its energy is directed toward ${h.focus}, and its traditional gifts include ${g.gifts.join("; ")}.`,
  );
  parts.push(`Shaped by the ${r.element} sign of ${r.rashi}, its expression is ${r.expression}, while ${g.sanskrit} itself ${g.expression}.`);

  const modifiers: string[] = [];
  if (info.dignity.includes("uchcha")) modifiers.push("exalted in this rashi, strengthening its constructive expression");
  if (info.dignity.includes("neecha")) modifiers.push("debilitated here, so its gifts need conscious cultivation and its lessons are felt directly");
  if (info.dignity.includes("moolatrikona")) modifiers.push("in its moolatrikona sign, giving it a stable and authoritative tone");
  else if (info.dignity.includes("swakshetra")) modifiers.push("in its own sign, adding stability and ease");
  if (info.combust) modifiers.push("combust with Surya, which can reduce outward expression while intensifying its inward pull");
  if (info.retrograde) modifiers.push("retrograde, which traditionally turns its energy inward and makes its lessons more reflective");
  if (modifiers.length > 0) {
    parts.push(`It is ${joinList(modifiers)}.`);
  }

  if (info.lordships.length > 0) {
    const houses = joinList(info.lordships.map((house) => ordinal(house)));
    const houseWord = info.lordships.length > 1 ? "houses" : "house";
    if (info.role === "yogakaraka") {
      parts.push(`For this Lagna it rules the ${houses} ${houseWord} and acts as a yogakaraka, making its placement especially important for the chart's overall promise.`);
    } else if (info.role === "benefic") {
      parts.push(`For this Lagna it rules the ${houses} ${houseWord} and functions as a benefic, so its placement is read as generally supportive.`);
    } else if (info.role === "malefic") {
      parts.push(`For this Lagna it rules the ${houses} ${houseWord} and carries a challenging functional role, so its lessons ask for conscious handling.`);
    } else {
      parts.push(`For this Lagna it rules the ${houses} ${houseWord} and works as a neutral influence whose result depends on its associations.`);
    }
  } else {
    parts.push(`As a shadow graha it has no rashi ownership; its effect is read through its house, sign, and dispositor ${info.signLord}.`);
  }

  if (info.strengthRatio !== null) {
    if (info.strengthRatio >= 1.1) {
      parts.push("Its calculated Shadbala is above the required threshold, giving it measurable strength to express these themes.");
    } else if (info.strengthRatio >= 0.85) {
      parts.push("Its calculated Shadbala is close to the required threshold, so its results depend strongly on supporting factors.");
    } else {
      parts.push("Its calculated Shadbala is below the required threshold, so its themes may need patience and conscious support.");
    }
  }

  parts.push(`Traditional cautions include ${g.challenges.join("; ")}, especially in matters of ${joinList(h.significations.slice(0, 3))}.`);

  return parts.join(" ");
}

export function buildPlanetReading(analysis: ChartAnalysis, info: ReadingGraha): InsightPlanetReading {
  return {
    graha: info.graha,
    rashi: info.rashi,
    house: info.house,
    nakshatra: info.nakshatra,
    pada: info.pada,
    dignity: info.dignity,
    retrograde: info.retrograde,
    reading: buildPlanetReadingText(analysis, info),
    confidence: planetConfidence(info),
  };
}

export function buildPlanetReadings(analysis: ChartAnalysis, filter?: readonly Graha[]): InsightPlanetReading[] {
  const items = filter
    ? filter.map((graha) => grahaInHouse(analysis, graha))
    : analysis.grahas;
  return items.map((info) => buildPlanetReading(analysis, info));
}

export function formatDashaRange(period: Pick<DashaPeriod, "start" | "end">): string {
  return `${formatDateHuman(period.start)} to ${formatDateHuman(period.end)}`;
}

export function buildDashaReading(
  analysis: ChartAnalysis,
  mahadasha: DashaPeriod,
  currentAntardasha: DashaPeriod | null,
  currentPratyantardasha: DashaPeriod | null,
): InsightDashaReading {
  const lord = grahaProfile(mahadasha.lord);
  const natal = grahaInHouse(analysis, mahadasha.lord);
  const natalRashi = rashiProfile(natal.rashi);
  const natalHouse = houseProfile(natal.house);
  const current = mahadasha.current;
  const parts: string[] = [];

  parts.push(
    `The ${lord.sanskrit} Mahadasha runs from ${formatDateHuman(mahadasha.start)} to ${formatDateHuman(mahadasha.end)}${current ? " and is the current period" : ""}.`,
  );
  parts.push(
    `${lord.sanskrit} is the karaka of ${lord.karaka}; its natal placement in the ${ordinal(natal.house)} house in ${natalRashi.rashi} (${natalRashi.english}) brings ${natalHouse.focus} into focus during this period.`,
  );
  parts.push(`Tradition associates this dasha with ${lord.gifts.join("; ")}, while asking for care around ${lord.challenges.join("; ")}.`);

  if (current && currentAntardasha) {
    const adLord = grahaProfile(currentAntardasha.lord);
    const adNatal = grahaInHouse(analysis, currentAntardasha.lord);
    parts.push(
      `Within it, the current ${adLord.sanskrit} Antardasha (${formatDashaRange(currentAntardasha)}) highlights ${adLord.gifts.join("; ")} through the ${ordinal(adNatal.house)} house themes of ${houseProfile(adNatal.house).focus}.`,
    );
  }
  if (current && currentPratyantardasha) {
    const pdLord = grahaProfile(currentPratyantardasha.lord);
    parts.push(
      `The current ${pdLord.sanskrit} Pratyantardasha (${formatDashaRange(currentPratyantardasha)}) adds a shorter-term emphasis on ${joinList(pdLord.keywords.slice(0, 3))}.`,
    );
  }

  return {
    lord: mahadasha.lord,
    start: mahadasha.start,
    end: mahadasha.end,
    current,
    reading: parts.join(" "),
  };
}

export function buildDashaReadings(
  analysis: ChartAnalysis,
  options: { all?: boolean } = {},
): InsightDashaReading[] {
  const timeline = analysis.chart.dashas.mahadashas;
  let selected = timeline;
  if (!options.all) {
    const currentIndex = timeline.findIndex((period) => period === analysis.currentMahadasha);
    const from = Math.max(currentIndex, 0);
    selected = timeline.slice(from, from + 3);
  }
  return selected.map((mahadasha) => {
    const isCurrent = mahadasha === analysis.currentMahadasha || mahadasha.current;
    return buildDashaReading(
      analysis,
      mahadasha,
      isCurrent ? analysis.currentAntardasha : null,
      isCurrent ? analysis.currentPratyantardasha : null,
    );
  });
}

export function currentDashaSentence(analysis: ChartAnalysis): string {
  const md = analysis.currentMahadasha;
  if (!md) return "No current Vimshottari Mahadasha could be determined from the calculated timeline.";
  const ad = analysis.currentAntardasha;
  const pd = analysis.currentPratyantardasha;
  const parts = [`The current period is ${md.lord} Mahadasha`];
  if (ad) parts.push(`${ad.lord} Antardasha`);
  if (pd) parts.push(`${pd.lord} Pratyantardasha`);
  return `${parts.join(", ")}.`;
}

const PLANET_ORDER: readonly Graha[] = [
  "Surya",
  "Chandra",
  "Mangala",
  "Budha",
  "Guru",
  "Shukra",
  "Shani",
  "Rahu",
  "Ketu",
];

export function allGrahaOrder(): readonly Graha[] {
  return PLANET_ORDER;
}

export function naturalBeneficNames(): readonly ClassicalGraha[] {
  return (Object.keys(GRAHA_PROFILES) as Graha[])
    .filter((graha) => GRAHA_PROFILES[graha].isNaturalBenefic)
    .filter((graha): graha is ClassicalGraha => graha !== "Rahu" && graha !== "Ketu");
}

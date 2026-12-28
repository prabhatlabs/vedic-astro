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

export function planetEnglish(graha: Graha): string {
  return grahaProfile(graha).english;
}

export function signEnglish(rashi: Rashi): string {
  return rashiProfile(rashi).english;
}

// Plain life-area wording for each of the twelve areas of life. The numbers
// stay in the detailed data views; prose uses these everyday labels instead.
const HOUSE_AREA_PLAIN: Record<number, string> = {
  1: "self, direction, and how you come across",
  2: "money, family, and everyday speech",
  3: "courage, siblings, skills, and communication",
  4: "home, inner peace, and foundations",
  5: "creativity, learning, children, and romance",
  6: "daily work, service, and keeping up with routines",
  7: "marriage, partnership, and contracts",
  8: "shared money, big changes, and hidden matters",
  9: "fortune, teachers, ethics, and long journeys",
  10: "career, public standing, and responsibility",
  11: "income, gains, friends, and long-term wishes",
  12: "rest, letting go, foreign places, and inner life",
};

export function houseAreaLabel(house: number): string {
  return HOUSE_AREA_PLAIN[house] ?? houseProfile(house).focus;
}

export function grahaPlacementPhrase(analysis: ChartAnalysis, graha: ClassicalGraha): string {
  const info = grahaInHouse(analysis, graha);
  return `${planetEnglish(info.graha)} in ${signEnglish(info.rashi)}, shaping ${houseAreaLabel(info.house)}`;
}

function areaSentence(analysis: ChartAnalysis, house: number, topic: string): string {
  const info = houseInfo(analysis, house);
  const lord = grahaInHouse(analysis, info.lord);
  return `${topic} is traditionally read through ${planetEnglish(info.lord)} in ${signEnglish(lord.rashi)}, which links it with ${houseAreaLabel(lord.house)}.`;
}

export function buildLagnaSubsections(analysis: ChartAnalysis): InsightSubsection[] {
  const profile = rashiProfile(analysis.lagnaRashi);
  const lagnaLord = grahaInHouse(analysis, analysis.lagnaLord);

  return [
    {
      title: "Personality",
      body: `${profile.personality} Your rising-sign ruler, ${planetEnglish(analysis.lagnaLord)} in ${signEnglish(lagnaLord.rashi)}, ties your sense of self to ${houseAreaLabel(lagnaLord.house)}.`,
    },
    {
      title: "Appearance and energy",
      body: `${profile.physical} In everyday terms, a ${profile.english} rising is described as ${profile.expression}.`,
    },
    {
      title: "Wellbeing",
      body: `${profile.health} Traditional wellbeing themes are general lifestyle pointers only, not a medical diagnosis.`,
    },
    {
      title: "Work",
      body: `${profile.career} ${areaSentence(analysis, 10, "Work and public life")}`,
    },
    {
      title: "Love and partnership",
      body: `${profile.relationship} ${areaSentence(analysis, 7, "Partnership")}`,
    },
  ];
}

export function buildNakshatraSubsections(analysis: ChartAnalysis): InsightSubsection[] {
  const moon = grahaInHouse(analysis, "Chandra");
  const moonNak = nakshatraProfile(moon.nakshatra);
  const lagnaNak = nakshatraProfile(analysis.lagnaNakshatra);
  return [
    {
      title: "Your birth star",
      body: `The Moon sits in the ${moon.nakshatra} birth star, described as ${moonNak.traits}. This is the star traditionally used for the Moon's timing and for name-syllable guidance.`,
    },
    {
      title: "Star at your rising moment",
      body: `The rising sign began in the ${analysis.lagnaNakshatra} star, described as ${lagnaNak.traits}. It adds a second flavour to how you present yourself.`,
    },
  ];
}

function planetConfidence(info: ReadingGraha): InsightConfidence {
  const weakened = info.dignity.includes("neecha");
  const weak = info.strengthRatio !== null && info.strengthRatio < 0.8;
  if (info.combust && weakened) return "low";
  if (weak && (weakened || info.combust)) return "low";
  if (!weakened && !info.combust && info.role !== "malefic") return "high";
  return "moderate";
}

function dignityPhrase(info: ReadingGraha): string[] {
  const phrases: string[] = [];
  if (info.dignity.includes("uchcha")) phrases.push("in its strongest sign, which supports clear expression");
  if (info.dignity.includes("neecha")) phrases.push("in a sign where it is generally considered weakened, so its gifts may need conscious cultivation");
  if (info.dignity.includes("moolatrikona")) phrases.push("in a favoured sign that gives it a steady tone");
  else if (info.dignity.includes("swakshetra")) phrases.push("in its own sign, adding stability and ease");
  if (info.combust) phrases.push("very close to the Sun, which can make it harder to express outwardly");
  if (info.retrograde) phrases.push("appearing to move backwards, which traditionally turns its energy inward and makes its lessons more reflective");
  return phrases;
}

function rolePhrase(info: ReadingGraha, areas: string): string {
  switch (info.role) {
    case "yogakaraka":
      return `For your rising sign it looks after ${areas}, and tradition treats it as a key planet for the overall promise of the chart.`;
    case "benefic":
      return `For your rising sign it looks after ${areas}, and its role is generally supportive.`;
    case "malefic":
      return `For your rising sign it looks after ${areas}, a role tradition treats as more demanding, so its lessons ask for conscious handling.`;
    default:
      return `For your rising sign it looks after ${areas}, and its effect depends greatly on the company it keeps.`;
  }
}

export function buildPlanetReadingText(analysis: ChartAnalysis, info: ReadingGraha): string {
  void analysis;
  const g = grahaProfile(info.graha);
  const r = rashiProfile(info.rashi);
  const parts: string[] = [];

  parts.push(
    `${g.english} sits in ${r.english}, shaping ${houseAreaLabel(info.house)}. Traditionally it is linked with ${g.karaka}.`,
  );
  parts.push(
    `In ${r.english} its expression is ${r.expression}, while ${g.english} itself ${g.expression}. Its traditional gifts include ${joinList(g.gifts)}.`,
  );

  const modifiers = dignityPhrase(info);
  if (modifiers.length > 0) {
    parts.push(`It is ${joinList(modifiers)}.`);
  }

  if (info.lordships.length > 0 && info.graha !== "Rahu" && info.graha !== "Ketu") {
    const areas = joinList([...new Set(info.lordships.map((house) => houseAreaLabel(house)))]);
    parts.push(rolePhrase(info, areas));
  } else if (info.graha === "Rahu" || info.graha === "Ketu") {
    parts.push(
      `${g.english} has no sign of its own in this tradition; its effect is read through where it sits and the planet ruling that sign, ${planetEnglish(info.signLord)}.`,
    );
  }

  if (info.strengthRatio !== null) {
    if (info.strengthRatio >= 1.1) {
      parts.push("Its calculated strength is above the usual benchmark, giving it plenty of capacity to express these themes.");
    } else if (info.strengthRatio >= 0.85) {
      parts.push("Its calculated strength is close to the usual benchmark, so its results depend strongly on supporting factors.");
    } else {
      parts.push("Its calculated strength is below the usual benchmark, so its themes may need patience and conscious support.");
    }
  }

  parts.push(`Traditional watch-outs include ${joinList(g.challenges)}, especially around ${houseAreaLabel(info.house)}.`);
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

export function lifePhaseName(lord: Graha): string {
  return `${planetEnglish(lord)} life phase`;
}

export function buildDashaReading(
  analysis: ChartAnalysis,
  mahadasha: DashaPeriod,
  currentAntardasha: DashaPeriod | null,
  currentPratyantardasha: DashaPeriod | null,
): InsightDashaReading {
  const lord = grahaProfile(mahadasha.lord);
  const natal = grahaInHouse(analysis, mahadasha.lord);
  const current = mahadasha.current;
  const parts: string[] = [];

  parts.push(
    current
      ? `You are currently in a ${lifePhaseName(mahadasha.lord)}.`
      : `The ${lifePhaseName(mahadasha.lord)} is one of the longer chapters of your life timeline.`,
  );
  parts.push(
    `${lord.english} is traditionally linked with ${lord.karaka}. In your birth chart it sits in ${signEnglish(natal.rashi)}, shaping ${houseAreaLabel(natal.house)}, so this phase brings those themes forward.`,
  );
  parts.push(`Tradition associates this phase with ${joinList(lord.gifts)}, while asking for care around ${joinList(lord.challenges)}.`);

  if (current && currentAntardasha) {
    const adLord = grahaProfile(currentAntardasha.lord);
    const adNatal = grahaInHouse(analysis, currentAntardasha.lord);
    parts.push(
      `Within it, your current sub-phase is ruled by ${adLord.english} in ${signEnglish(adNatal.rashi)}, highlighting ${joinList(adLord.gifts)} through ${houseAreaLabel(adNatal.house)}.`,
    );
  }
  if (current && currentPratyantardasha) {
    const pdLord = grahaProfile(currentPratyantardasha.lord);
    parts.push(
      `A shorter inner phase within that is ruled by ${pdLord.english}, adding emphasis on ${joinList(pdLord.keywords.slice(0, 3))}.`,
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
  if (!md) return "Your current life phase could not be determined from the calculated timeline.";
  const ad = analysis.currentAntardasha;
  const pd = analysis.currentPratyantardasha;
  const parts = [`You are currently in a ${lifePhaseName(md.lord)}`];
  if (ad) parts.push(`with a ${planetEnglish(ad.lord)} sub-phase`);
  if (pd) parts.push(`and a shorter ${planetEnglish(pd.lord)} inner phase`);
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

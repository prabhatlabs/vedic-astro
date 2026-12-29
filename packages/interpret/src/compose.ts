import {
  calculateKaalSarp,
  calculateMangalDosha,
  calculateSadeSati,
  matchNamaAkshara,
} from "@vedic-astro/engine/worker";
import {
  INSIGHT_SCHEMA_VERSION,
  type BabyNameSyllable,
  type ChartResult,
  type DayWindowsResult,
  type Graha,
  type InsightDoshaReading,
  type InsightFact,
  type InsightGemstoneReading,
  type InsightParagraph,
  type InsightReport,
  type InsightSection,
  type InsightSource,
  type InsightSubsection,
  type InsightTldr,
  type InsightTldrPoint,
  type InsightYogaReading,
  type KaalSarpResult,
  type MangalDoshaResult,
  type MatchingResult,
  type PeriodTransitResult,
  type ProductId,
  type Rashi,
  type SadeSatiResult,
} from "@vedic-astro/shared";
import type { ProductPayload, ProductRequest } from "./facts.ts";
import type { InterpretPayload } from "./payload.ts";
import { InterpretError } from "./errors.ts";
import { buildHoroscopeGuide, buildLifeGuide } from "./guide/index.ts";
import { grahaProfile } from "./knowledge/grahas.ts";
import { houseProfile, ordinal } from "./knowledge/houses.ts";
import { nakshatraProfile } from "./knowledge/nakshatras.ts";
import {
  karanaMeaning,
  pakshaLabel,
  panchangaYogaMeaning,
  tithiTheme,
  VARA_MEANINGS,
} from "./knowledge/panchanga.ts";
import { rashiProfile } from "./knowledge/rashis.ts";
import { sourcesForProduct } from "./knowledge/sources.ts";
import { yogaKnowledge } from "./knowledge/yogas.ts";
import {
  analyzeChart,
  buildDashaReadings,
  buildLagnaSubsections,
  buildNakshatraSubsections,
  buildPlanetReadings,
  currentDashaSentence,
  formatDateHuman,
  grahaInHouse,
  houseAreaLabel,
  houseInfo,
  joinList,
  lifePhaseName,
  lordOfHouse,
  planetEnglish,
  signEnglish,
  withArticle,
  type ChartAnalysis,
} from "./reading.ts";

type ReportContext = { request: ProductRequest; payload: ProductPayload };

const HOUSE_TOPIC: Record<number, string> = {
  1: "Self and direction",
  2: "Money and family",
  3: "Courage and communication",
  4: "Home and foundations",
  5: "Creativity and learning",
  6: "Daily work and service",
  7: "Partnership",
  8: "Changes and shared resources",
  9: "Fortune and higher learning",
  10: "Career and public life",
  11: "Income and networks",
  12: "Rest and inner life",
};

function requireChart(request: ProductRequest): ChartResult {
  if (!request.chart) throw new InterpretError("MISSING_CHART", `${request.product} requires a natal chart`);
  return request.chart;
}

function namePrefix(request: ProductRequest): string {
  const name = request.name?.trim();
  return name ? `${name}'s ` : "";
}

// ---------------------------------------------------------------------------
// Plain-language overview paragraphs
// ---------------------------------------------------------------------------

function overviewParagraphs(analysis: ChartAnalysis, request: ProductRequest): string[] {
  const lagna = rashiProfile(analysis.lagnaRashi);
  const moon = grahaInHouse(analysis, "Chandra");
  const moonNak = nakshatraProfile(moon.nakshatra);
  const nativeName = request.name?.trim();
  const subject = nativeName ? `${nativeName}'s chart` : "This chart";
  const paragraphs = [
    `${subject} has a ${lagna.english} rising sign, giving it ${withArticle(`${lagna.expression} tone`)} and an emphasis on ${joinList(lagna.keywords)}.`,
    `The Moon sits in ${signEnglish(moon.rashi)}, shaping ${houseAreaLabel(moon.house)}. Your birth star is ${moon.nakshatra}, traditionally described as ${moonNak.traits}.`,
    currentDashaSentence(analysis),
  ];
  const present = analysis.chart.yogas.filter((yoga) => yoga.status === "present");
  if (present.length > 0) {
    paragraphs.push(
      present.length === 1
        ? "One traditional pattern is marked present in this chart; it is explained in the detailed patterns section below."
        : `${present.length} traditional patterns are marked present in this chart; they are explained in the detailed patterns section below.`,
    );
  }
  return paragraphs;
}

function overviewSection(analysis: ChartAnalysis, request: ProductRequest): InsightSection {
  return { id: "overview", kind: "overview", title: "Overview", paragraphs: overviewParagraphs(analysis, request) };
}

function ascendantSection(analysis: ChartAnalysis): InsightSection {
  return {
    id: "ascendant",
    kind: "ascendant",
    title: "Your rising sign",
    rashi: analysis.lagnaRashi,
    lord: analysis.lagnaLord,
    subsections: buildLagnaSubsections(analysis),
  };
}

function nakshatraSection(analysis: ChartAnalysis): InsightSection {
  return { id: "nakshatra", kind: "subsections", title: "Your birth star", items: buildNakshatraSubsections(analysis) };
}

function planetsSection(analysis: ChartAnalysis, filter?: readonly Graha[]): InsightSection {
  return { id: "planets", kind: "planets", title: "Planet by planet", items: buildPlanetReadings(analysis, filter) };
}

function dashasSection(analysis: ChartAnalysis, all = true): InsightSection {
  return { id: "dashas", kind: "dashas", title: "Life phases", items: buildDashaReadings(analysis, { all }) };
}

// ---------------------------------------------------------------------------
// Patterns (yogas) and demanding patterns (doshas)
// ---------------------------------------------------------------------------

function yogaItems(analysis: ChartAnalysis): InsightYogaReading[] {
  return analysis.chart.yogas
    .filter((yoga) => yoga.status === "present" || yoga.status === "indeterminate")
    .map((yoga) => {
      const knowledge = yogaKnowledge(yoga.rule_id, yoga.name);
      const effect =
        yoga.status === "indeterminate"
          ? `Birth-time precision leaves this pattern uncertain. If present, it would mean: ${knowledge.effect.charAt(0).toLowerCase()}${knowledge.effect.slice(1)}`
          : knowledge.effect;
      return {
        rule_id: yoga.rule_id,
        name: yoga.name,
        status: yoga.status,
        tone: knowledge.tone,
        definition: knowledge.definition,
        effect,
      };
    });
}

function yogasSection(analysis: ChartAnalysis): InsightSection {
  return { id: "yogas", kind: "yogas", title: "Supportive and challenging patterns", items: yogaItems(analysis) };
}

function doshaStatusLabel(status: string): string {
  switch (status) {
    case "present":
      return "Present";
    case "absent":
      return "Not present";
    case "cancelled":
      return "Softened / cancelled";
    case "indeterminate":
      return "Uncertain";
    default:
      return status;
  }
}

const MANGAL_HOUSES_TEXT = "positions 1, 2, 4, 7, 8, and 12";

function mangalDoshaReading(result: MangalDoshaResult): string {
  const refLabels: Record<string, string> = { lagna: "rising sign", chandra: "Moon", shukra: "Venus" };
  const refs =
    result.manglik_references.length > 0
      ? result.manglik_references.map((ref) => refLabels[ref] ?? ref).join(", ")
      : "none";
  if (result.status === "absent") {
    return `Mars does not fall in the traditionally sensitive positions (${MANGAL_HOUSES_TEXT}) counted from the rising sign, the Moon, or Venus, so the Mars partnership pattern is not flagged in this calculation. Other traditions count only five of these positions, or only from the rising sign, so calculators can differ.`;
  }
  const base = `Mars falls in a traditionally sensitive position (${MANGAL_HOUSES_TEXT}) counted from the rising sign, the Moon, or Venus; the flagged reference points here are ${refs}. Tradition reads this as extra drive and friction in close partnership, best handled with patience, honesty, and respect for differences. Other schools count five positions instead of six, or use fewer reference points, so this result can differ between calculators.`;
  if (result.status === "cancelled") {
    return `${base} Traditional softening factors were also found: ${joinList(result.cancellations)}.`;
  }
  if (result.status === "indeterminate") {
    return `${base} Because the birth time is uncertain, this result is marked uncertain.`;
  }
  return base;
}

function kaalSarpReading(result: KaalSarpResult): string {
  if (result.status === "absent") {
    return "The seven main planets are not all gathered on one side of the Rahu-Ketu axis, so this intense pattern is not flagged in this chart.";
  }
  const typePhrase = result.type ? ` (the ${result.type} form)` : "";
  const base = `All seven main planets fall on one side of the Rahu-Ketu axis${typePhrase}. Tradition reads this as an intense, concentrated pattern that rewards discipline, self-awareness, and steady effort over shortcuts.`;
  if (result.status === "indeterminate") return `${base} Because the birth time is uncertain, this result is marked uncertain.`;
  return base;
}

function sadeSatiReading(result: SadeSatiResult): string {
  const upcoming = result.periods.some((period) => period.current || period.start > result.evaluation_at);
  const future = upcoming ? " Calculated upcoming windows are listed in the facts below." : "";
  if (result.active) {
    return `Saturn's long crossing is active right now, in its ${result.phase} stage over your Moon sign. Tradition reads this as a time of structure, responsibility, and gradual maturation; patience and sustainable routines matter more than sudden reactions.${future}`;
  }
  if (result.small_panoti) {
    return `Saturn's long crossing is not active right now, but Saturn is in a neighbouring position to your Moon sign, traditionally read as a smaller, lighter version of the same theme.${future}`;
  }
  return `Saturn's long crossing is not active right now. Saturn is well away from the three-sign belt around your Moon sign.${future}`;
}

function doshaItems(chart: ChartResult, evaluationUtc: string): InsightDoshaReading[] {
  const mangal = calculateMangalDosha(chart);
  const kaal = calculateKaalSarp(chart);
  const sade = calculateSadeSati(chart, evaluationUtc);
  const sadeStatus = sade.active
    ? `Active — ${sade.phase} stage`
    : sade.small_panoti
      ? "Not active — lighter version"
      : "Not active";
  return [
    { key: "mangal_dosha", name: "Mars partnership pattern", status: doshaStatusLabel(mangal.status), reading: mangalDoshaReading(mangal) },
    { key: "kaal_sarp", name: "Rahu-Ketu concentration pattern", status: doshaStatusLabel(kaal.status), reading: kaalSarpReading(kaal) },
    { key: "sade_sati", name: "Saturn's long crossing", status: sadeStatus, reading: sadeSatiReading(sade) },
  ];
}

function doshasSection(chart: ChartResult, evaluationUtc: string, keys?: readonly string[]): InsightSection {
  const items = doshaItems(chart, evaluationUtc).filter((item) => !keys || keys.includes(item.key));
  return { id: "doshas", kind: "doshas", title: "Patterns to handle with care", items };
}

// ---------------------------------------------------------------------------
// Gemstones
// ---------------------------------------------------------------------------

function luckyPlanet(analysis: ChartAnalysis): { graha: Graha; rationale: string } {
  const lagna = analysis.lagnaLord;
  const fortune = lordOfHouse(analysis, 9);
  const candidates = analysis.grahas.filter(
    (info) => info.graha !== "Rahu" && info.graha !== "Ketu" && info.graha !== lagna && info.graha !== fortune,
  );
  const beneficial = candidates.filter((info) => info.role === "benefic" || info.role === "yogakaraka");
  const natural = beneficial.find((info) => grahaProfile(info.graha).isNaturalBenefic);
  const chosen = natural ?? beneficial[0] ?? candidates.find((info) => info.role === "benefic");

  if (chosen) {
    const areas = joinList([...new Set(chosen.lordships.map((house) => houseAreaLabel(house)))]);
    return {
      graha: chosen.graha,
      rationale: `For a ${signEnglish(analysis.lagnaRashi)} rising chart, ${planetEnglish(chosen.graha)} looks after ${areas} and plays a generally supportive role, so its stone is suggested as the lucky stone.`,
    };
  }

  const fallback = grahaInHouse(analysis, fortune);
  return {
    graha: fallback.graha,
    rationale: `${planetEnglish(fallback.graha)} rules fortune and higher learning in this chart and is the closest supportive planet available for a lucky stone.`,
  };
}

function gemstoneCard(role: string, title: string, graha: Graha, rationale: string): InsightGemstoneReading {
  const gem = grahaProfile(graha).gemstone;
  return {
    role,
    title,
    gemstone: `${gem.name} (${gem.english})`,
    how_to_wear: gem.how_to_wear,
    mantra: gem.mantra,
    rationale,
    note: gem.note,
  };
}

function gemstoneItems(analysis: ChartAnalysis): InsightGemstoneReading[] {
  const lagnaRashi = rashiProfile(analysis.lagnaRashi);
  const ninth = houseInfo(analysis, 9);
  const ninthLord = grahaInHouse(analysis, ninth.lord);
  const lucky = luckyPlanet(analysis);
  return [
    gemstoneCard(
      "life",
      "Life stone",
      analysis.lagnaLord,
      `Your rising sign is ${lagnaRashi.english}, ruled by ${planetEnglish(analysis.lagnaLord)}, so tradition links your life stone with ${planetEnglish(analysis.lagnaLord)}.`,
    ),
    gemstoneCard("lucky", "Lucky stone", lucky.graha, lucky.rationale),
    gemstoneCard(
      "fortune",
      "Fortune stone",
      ninth.lord,
      `Fortune and higher learning are linked with ${planetEnglish(ninth.lord)} in ${signEnglish(ninthLord.rashi)} in this chart, so its stone is used as the fortune stone.`,
    ),
  ];
}

function gemstonesSection(analysis: ChartAnalysis): InsightSection {
  return { id: "gemstones", kind: "gemstones", title: "Gemstones", items: gemstoneItems(analysis) };
}

// ---------------------------------------------------------------------------
// Facts sections (data views: technical labels are fine here)
// ---------------------------------------------------------------------------

function panchangaFacts(chart: ChartResult): InsightFact[] {
  const p = chart.panchanga;
  const birth = chart.birth_input;
  const vara = VARA_MEANINGS[p.vara.name];
  const nakshatra = nakshatraProfile(p.nakshatra.nakshatra);
  const localDate = birth.local_datetime.slice(0, 10);
  const localTime = birth.local_datetime.slice(11, 16);
  return [
    { label: "Date & time of birth", value: `${formatDateHuman(localDate)} at ${localTime} (${birth.timezone})` },
    { label: "Birth coordinates", value: `${birth.latitude.toFixed(4)}°, ${birth.longitude.toFixed(4)}°` },
    { label: "Lunar day (tithi)", value: `${pakshaLabel(p.tithi.paksha)} ${p.tithi.name} — a day traditionally linked to ${tithiTheme(p.tithi.number)}.` },
    { label: "Weekday lord (vara)", value: `${p.vara.name} (${vara?.planet ?? "day lord"}) — ${vara?.theme ?? "the day's planetary quality"}.` },
    { label: "Birth star (nakshatra)", value: `${p.nakshatra.nakshatra} part ${p.nakshatra.pada}, lord ${p.nakshatra.lord} — ${nakshatra.traits}.` },
    { label: "Day pattern (nitya yoga)", value: panchangaYogaMeaning(p.yoga.name) },
    { label: "Half-day period (karana)", value: karanaMeaning(p.karana.name) },
  ];
}

function birthPanchangaSection(chart: ChartResult): InsightSection {
  return { id: "panchanga", kind: "facts", title: "Birth day details", items: panchangaFacts(chart) };
}

function strengthsSection(analysis: ChartAnalysis): InsightSection | null {
  const entries = analysis.chart.strengths.shadbala.grahas;
  if (entries.length === 0) return null;
  const items: InsightFact[] = entries.map((entry) => ({
    label: `${planetEnglish(entry.graha)} strength score`,
    value: `${entry.total.toFixed(0)} against a required ${entry.required.toFixed(0)} (ratio ${entry.ratio.toFixed(2)})`,
  }));
  return { id: "strengths", kind: "facts", title: "Calculated strengths", items };
}

function vargaSubsections(analysis: ChartAnalysis): InsightSubsection[] {
  const { chart } = analysis;
  const capture = (id: "D9" | "D10", label: string, purpose: string): InsightSubsection | null => {
    const varga = chart.charts[id];
    if (!varga) return null;
    return {
      title: label,
      body: `${purpose} In this chart it begins in ${signEnglish(varga.ascendant.rashi)}.`,
    };
  };
  return [
    capture("D9", "Inner strengths chart", "This supporting chart is traditionally read for inner strength, faith, and the subtler side of marriage and partnership."),
    capture("D10", "Work chart", "This supporting chart is traditionally read for vocation, public work, and the direction of career effort."),
  ].filter((item): item is InsightSubsection => item !== null);
}

function vargasSection(analysis: ChartAnalysis): InsightSection | null {
  const items = vargaSubsections(analysis);
  if (items.length === 0) return null;
  return { id: "vargas", kind: "subsections", title: "Supporting charts", items };
}

// ---------------------------------------------------------------------------
// Plain area readings
// ---------------------------------------------------------------------------

function houseBrief(analysis: ChartAnalysis, house: number): string {
  const h = houseInfo(analysis, house);
  const lord = grahaInHouse(analysis, h.lord);
  const topic = HOUSE_TOPIC[house] ?? houseAreaLabel(house);
  const parts = [
    `${topic} is traditionally read through ${planetEnglish(h.lord)} in ${signEnglish(lord.rashi)}, linking it with ${houseAreaLabel(lord.house)}.`,
  ];
  if (h.occupants.length > 0) {
    const names = joinList(h.occupants.map((graha) => planetEnglish(graha)));
    const themes = joinList(h.occupants.map((graha) => grahaProfile(graha).keywords.slice(0, 2).join(" and ")));
    const verb = h.occupants.length > 1 ? "sit" : "sits";
    parts.push(`${names} ${verb} directly in this area, bringing ${themes} into the picture.`);
  } else {
    parts.push("No planet sits there directly, so its ruling planet is the main indicator to follow.");
  }
  return parts.join(" ");
}

function dashaFocusParagraph(analysis: ChartAnalysis): string {
  const md = analysis.currentMahadasha;
  if (!md) return currentDashaSentence(analysis);
  const lord = grahaProfile(md.lord);
  const ad = analysis.currentAntardasha ? grahaProfile(analysis.currentAntardasha.lord) : null;
  const subText = ad ? ` Your current sub-phase, ruled by ${ad.english}, colours this with ${joinList(ad.gifts)}.` : "";
  return `${currentDashaSentence(analysis)} This phase brings ${joinList(lord.gifts)} into focus, asking for care around ${joinList(lord.challenges)}.${subText}`;
}

function houseReadingParagraphs(analysis: ChartAnalysis, houses: readonly number[], lead: string): InsightParagraph[] {
  const paragraphs: InsightParagraph[] = [{ body: lead }];
  for (const house of houses) {
    paragraphs.push({ heading: HOUSE_TOPIC[house] ?? "Life area", body: houseBrief(analysis, house) });
  }
  paragraphs.push({ heading: "Current life phase", body: dashaFocusParagraph(analysis) });
  return paragraphs;
}

function paragraphsSection(id: string, title: string, items: InsightParagraph[]): InsightSection {
  return { id, kind: "paragraphs", title, items };
}

function subsectionsSection(id: string, title: string, items: InsightSubsection[]): InsightSection {
  return { id, kind: "subsections", title, items };
}

function factsSection(id: string, title: string, items: InsightFact[]): InsightSection {
  return { id, kind: "facts", title, items };
}

// ---------------------------------------------------------------------------
// Guidance, cautions, qualifications
// ---------------------------------------------------------------------------

function buildGuidance(analysis: ChartAnalysis | null, extra: readonly string[] = []): string[] {
  const items: string[] = [...extra];
  if (analysis) {
    const lagna = rashiProfile(analysis.lagnaRashi);
    items.push(
      `With a ${lagna.english} rising sign, routines that support ${joinList(lagna.keywords)} are traditionally favoured.`,
    );
    const md = analysis.currentMahadasha;
    if (md) {
      const lord = grahaProfile(md.lord);
      items.push(`During your current ${lord.english} life phase, lean into ${lord.gifts[0]} while pacing ${lord.challenges[0]}.`);
    }
    const life = grahaProfile(analysis.lagnaLord).gemstone;
    items.push(
      `The traditional life stone for a ${lagna.english} rising sign is ${life.name} (${life.english}); treat gemstones as a cultural and spiritual practice rather than a guaranteed outcome.`,
    );
  }
  if (items.length === 0) items.push("Read every indication alongside the whole chart and your current life phase rather than in isolation.");
  return [...new Set(items)];
}

function buildCautions(
  chart: ChartResult | null,
  analysis: ChartAnalysis | null,
  doshas: readonly InsightDoshaReading[] = [],
  extra: readonly string[] = [],
): string[] {
  const items: string[] = [...extra];
  if (analysis) {
    for (const info of analysis.grahas) {
      if (info.combust) {
        items.push(`${planetEnglish(info.graha)} sits very close to the Sun in ${signEnglish(info.rashi)}; read its indications with patience and supporting factors.`);
      }
      if (info.dignity.includes("neecha")) {
        items.push(`${planetEnglish(info.graha)} sits in a sign where it is generally considered weakened (${signEnglish(info.rashi)}); its gifts traditionally need conscious cultivation.`);
      }
    }
  }
  for (const dosha of doshas) {
    if (dosha.status === "Present" || dosha.status === "Uncertain") {
      items.push(`${dosha.name} is marked ${dosha.status.toLowerCase()}; weigh it with the whole chart and current life phase rather than as a standalone verdict.`);
    }
  }
  if (chart?.uncertainty && chart.uncertainty.unstable.length > 0) {
    items.push(
      "Small uncertainty in the recorded birth time could shift a few chart details, so readings that depend on the exact rising moment should be treated gently.",
    );
  }
  if (items.length === 0) {
    items.push("No major calculated strain stands out, but every indication still depends on the whole chart and your current life phase.");
  }
  return [...new Set(items)].slice(0, 6);
}

function qualifications(): string[] {
  return [
    "Traditional Parashari Jyotish interpretation assembled from calculated chart facts; it is not a scientific forecast.",
    "Wellbeing, money, legal, and relationship themes are traditional indications only and should not replace advice from qualified professionals.",
  ];
}

function baseReport(
  product: ProductId,
  title: string,
  summary: string,
  sections: InsightSection[],
  guidance: string[],
  cautions: string[],
  tldr: InsightTldr,
  sources: InsightSource[],
): InsightReport {
  return {
    schema_version: INSIGHT_SCHEMA_VERSION,
    product,
    title,
    summary,
    tldr,
    sources,
    sections,
    guidance,
    cautions,
    qualifications: qualifications(),
  };
}

function chartSummary(overview: InsightSection, extra?: string): string {
  if (overview.kind !== "overview") return extra ?? "";
  const [first = "", second = ""] = overview.paragraphs;
  return [first, second, extra].filter((part) => part && part.length > 0).join(" ");
}

// ---------------------------------------------------------------------------
// TL;DR builders (plain language only)
// ---------------------------------------------------------------------------

function point(topic: string, body: string): InsightTldrPoint {
  return { topic, body };
}

function naturePoint(analysis: ChartAnalysis): InsightTldrPoint {
  const lagna = rashiProfile(analysis.lagnaRashi);
  return point(
    "Your nature",
    `A ${lagna.english} rising sign: ${lagna.expression}, with strengths in ${joinList(lagna.keywords)}.`,
  );
}

function birthStarPoint(analysis: ChartAnalysis): InsightTldrPoint {
  const moon = grahaInHouse(analysis, "Chandra");
  const traits = nakshatraProfile(moon.nakshatra).traits;
  return point("Your birth star", `Your Moon sits in the ${moon.nakshatra} birth star, traditionally described as ${traits}.`);
}

function areaPoint(analysis: ChartAnalysis, house: number, topic: string): InsightTldrPoint {
  const info = houseInfo(analysis, house);
  const lord = grahaInHouse(analysis, info.lord);
  return point(
    topic,
    `${topic} is guided by ${planetEnglish(info.lord)} in ${signEnglish(lord.rashi)}, linking it with ${houseAreaLabel(lord.house)}.`,
  );
}

function nowPoint(analysis: ChartAnalysis): InsightTldrPoint {
  const md = analysis.currentMahadasha;
  if (!md) return point("Right now", currentDashaSentence(analysis));
  const lord = grahaProfile(md.lord);
  const ad = analysis.currentAntardasha;
  const sub = ad ? ` The sub-phase is ruled by ${planetEnglish(ad.lord)}.` : "";
  return point("Right now", `${currentDashaSentence(analysis)} This phase favours ${joinList(lord.gifts)}.${sub}`);
}

function patternsPoint(analysis: ChartAnalysis): InsightTldrPoint {
  const items = yogaItems(analysis).filter((item) => item.status === "present");
  if (items.length === 0) {
    return point("Supportive patterns", "No strong supportive pattern is marked present in this chart, so progress is read more from individual planets and timing.");
  }
  const effects = items.slice(0, 2).map((item) => item.effect);
  return point(
    "Supportive patterns",
    items.length === 1
      ? `One pattern stands out: ${effects[0] ? effects[0].charAt(0).toLowerCase() + effects[0].slice(1) : ""}`
      : `${items.length} patterns stand out. For example: ${effects.join(" ")}`,
  );
}

function watchPoint(analysis: ChartAnalysis): InsightTldrPoint {
  for (const info of analysis.grahas) {
    if (info.combust) {
      return point("Watch-outs", `${planetEnglish(info.graha)} sits very close to the Sun, so give that part of life extra patience and support.`);
    }
    if (info.dignity.includes("neecha")) {
      return point("Watch-outs", `${planetEnglish(info.graha)} sits in a weakened sign, so its lessons may need conscious cultivation rather than force.`);
    }
  }
  return point("Watch-outs", "No single planet stands out as strained; the main caution is to read each theme together with your current life phase.");
}

function gemstonePoint(analysis: ChartAnalysis): InsightTldrPoint {
  const gem = grahaProfile(analysis.lagnaLord).gemstone;
  return point("Gemstone", `Your traditional life stone is ${gem.name} (${gem.english}). ${gem.note}`);
}

function birthDayPoint(chart: ChartResult): InsightTldrPoint {
  const vara = VARA_MEANINGS[chart.panchanga.vara.name];
  const dayName = vara?.english ?? "weekday";
  return point(
    "Birth day",
    `Your birth weekday is traditionally linked with ${vara?.theme ?? "the day's quality"} (${dayName}), and the lunar day is linked with ${tithiTheme(chart.panchanga.tithi.number)}.`,
  );
}

function headline(analysis: ChartAnalysis): string {
  const moon = grahaInHouse(analysis, "Chandra");
  return `${signEnglish(analysis.lagnaRashi)} rising, Moon in ${signEnglish(moon.rashi)} — the short version.`;
}

function genericTldr(analysis: ChartAnalysis, chart: ChartResult, topics: readonly string[]): InsightTldr {
  const byTopic: Record<string, InsightTldrPoint> = {
    nature: naturePoint(analysis),
    birthStar: birthStarPoint(analysis),
    work: areaPoint(analysis, 10, "Work"),
    relationships: areaPoint(analysis, 7, "Relationship"),
    wealth: areaPoint(analysis, 11, "Money and gains"),
    learning: areaPoint(analysis, 5, "Learning and creativity"),
    now: nowPoint(analysis),
    patterns: patternsPoint(analysis),
    watch: watchPoint(analysis),
    gemstone: gemstonePoint(analysis),
    birthDay: birthDayPoint(chart),
  };
  return {
    headline: headline(analysis),
    points: topics.map((topic) => byTopic[topic]).filter((item): item is InsightTldrPoint => Boolean(item)),
  };
}

function marsPoint(analysis: ChartAnalysis, evaluationUtc: string): InsightTldrPoint {
  const mars = calculateMangalDosha(analysis.chart);
  void evaluationUtc;
  if (mars.status === "absent") {
    return point("Mars pattern", "Mars does not fall in a traditionally sensitive position for partnership in this calculation, though traditions vary on the exact positions counted.");
  }
  if (mars.status === "cancelled") {
    return point("Mars pattern", "The Mars partnership pattern is flagged but traditionally softened by other factors in this chart; patience and honesty are the traditional advice.");
  }
  return point("Mars pattern", "Mars falls in a traditionally sensitive position for partnership; tradition advises patience, honesty, and respect for differences. Traditions vary on the exact positions counted.");
}

// ---------------------------------------------------------------------------
// Product reports
// ---------------------------------------------------------------------------

function kundliReport(context: ReportContext, analysis: ChartAnalysis, variant: "kundli" | "life_report" | "brihat_kundli"): InsightReport {
  const { request } = context;
  const chart = requireChart(request);
  const overview = overviewSection(analysis, request);
  const evaluationUtc = request.evaluation_utc ?? chart.dashas.evaluation_at;
  const doshas = doshaItems(chart, evaluationUtc);
  const sections: InsightSection[] = [
    overview,
    ascendantSection(analysis),
    nakshatraSection(analysis),
    planetsSection(analysis),
    yogasSection(analysis),
    doshasSection(chart, evaluationUtc),
    dashasSection(analysis, true),
  ];

  if (variant === "life_report" || variant === "brihat_kundli") {
    sections.push(
      subsectionsSection("life_areas", "Life areas", [
        { title: "Career and public life", body: `${houseBrief(analysis, 10)} ${houseBrief(analysis, 11)}` },
        { title: "Relationships and partnership", body: houseBrief(analysis, 7) },
        { title: "Wealth and resources", body: `${houseBrief(analysis, 2)} ${houseBrief(analysis, 11)}` },
        { title: "Wellbeing", body: `${houseBrief(analysis, 6)} Traditional wellbeing themes are lifestyle pointers, not a medical diagnosis.` },
        { title: "Education and inner life", body: `${houseBrief(analysis, 4)} ${houseBrief(analysis, 5)} ${houseBrief(analysis, 9)}` },
      ]),
    );
  }
  if (variant === "brihat_kundli") {
    const vargas = vargasSection(analysis);
    if (vargas) sections.push(vargas);
    const strengths = strengthsSection(analysis);
    if (strengths) sections.push(strengths);
  }

  sections.push(gemstonesSection(analysis), birthPanchangaSection(chart));

  const titleSuffix =
    variant === "life_report" ? "Life report in simple words" : variant === "brihat_kundli" ? "Full kundli reading in simple words" : "Kundli in simple words";
  return baseReport(
    request.product,
    `${namePrefix(request)}${titleSuffix}`,
    chartSummary(overview),
    sections,
    buildGuidance(analysis),
    buildCautions(chart, analysis, doshas),
    genericTldr(analysis, chart, ["nature", "birthStar", "work", "relationships", "wealth", "now", "patterns", "watch", "gemstone", "birthDay"]),
    sourcesForProduct(request.product, chart),
  );
}

function ascendantProductReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request } = context;
  const chart = requireChart(request);
  const overview = overviewSection(analysis, request);
  const sections = [overview, ascendantSection(analysis), nakshatraSection(analysis)];
  return baseReport(
    request.product,
    `${namePrefix(request)}Rising sign in simple words`,
    chartSummary(overview),
    sections,
    buildGuidance(analysis),
    buildCautions(chart, analysis),
    genericTldr(analysis, chart, ["nature", "birthStar", "work", "relationships", "watch"]),
    sourcesForProduct(request.product, chart),
  );
}

function careerReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request } = context;
  const chart = requireChart(request);
  const overview = overviewSection(analysis, request);
  const d10 = chart.charts.D10;
  const d10Text = d10
    ? `The supporting work chart begins in ${signEnglish(d10.ascendant.rashi)}, adding its own vocational tone to the career reading.`
    : "No supporting work chart is available in the supplied calculation.";
  const sections: InsightSection[] = [
    overview,
    paragraphsSection("career", "Work and career", [
      ...houseReadingParagraphs(analysis, [10, 6, 11], "Work is read from your public-life area, your daily-work area, and your gains area, together with the supporting work chart and your current life phase."),
      { heading: "Supporting work chart", body: d10Text },
    ]),
    planetsSection(analysis, ["Surya", "Budha", "Shani", "Guru"]),
    dashasSection(analysis, false),
    yogasSection(analysis),
  ];
  const tenthLord = grahaInHouse(analysis, houseInfo(analysis, 10).lord);
  return baseReport(
    request.product,
    `${namePrefix(request)}Career in simple words`,
    chartSummary(overview, "Career is read mainly from your public-life area, its ruling planet, the supporting work chart, and your current life phase."),
    sections,
    buildGuidance(analysis, [
      `Professional growth is traditionally supported by working with the strengths of ${planetEnglish(tenthLord.graha)}, the planet ruling your public-life area.`,
    ]),
    buildCautions(chart, analysis),
    genericTldr(analysis, chart, ["nature", "work", "now", "patterns", "watch"]),
    sourcesForProduct(request.product, chart),
  );
}

function loveReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request } = context;
  const chart = requireChart(request);
  const overview = overviewSection(analysis, request);
  const evaluationUtc = request.evaluation_utc ?? chart.dashas.evaluation_at;
  const d9 = chart.charts.D9;
  const d9Text = d9
    ? `The supporting inner chart begins in ${signEnglish(d9.ascendant.rashi)}, which traditionally refines the inner side of partnership.`
    : "No supporting inner chart is available in the supplied calculation.";
  const doshas = doshaItems(chart, evaluationUtc).filter((item) => item.key === "mangal_dosha");
  const sections: InsightSection[] = [
    overview,
    paragraphsSection("relationship", "Love and partnership", [
      ...houseReadingParagraphs(analysis, [7], "Partnership is read from your partnership area, Venus, the supporting inner chart, the Mars pattern, and life-phase timing."),
      { heading: "Supporting inner chart", body: d9Text },
    ]),
    planetsSection(analysis, ["Shukra", "Mangala", "Chandra", "Guru"]),
    { id: "doshas", kind: "doshas", title: "Patterns to handle with care", items: doshas },
    dashasSection(analysis, false),
  ];
  const seventhLord = houseInfo(analysis, 7).lord;
  return baseReport(
    request.product,
    `${namePrefix(request)}Love and partnership in simple words`,
    chartSummary(overview, "Partnership is read from your partnership area, Venus, the supporting inner chart, the Mars pattern, and life-phase timing."),
    sections,
    buildGuidance(analysis, [
      `In relationships, ${planetEnglish(seventhLord)} — the planet ruling your partnership area — is the key planet to understand and work with consciously.`,
    ]),
    buildCautions(chart, analysis, doshas),
    {
      headline: headline(analysis),
      points: [naturePoint(analysis), areaPoint(analysis, 7, "Relationship"), marsPoint(analysis, evaluationUtc), nowPoint(analysis), watchPoint(analysis)],
    },
    sourcesForProduct(request.product, chart),
  );
}

function businessReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request } = context;
  const chart = requireChart(request);
  const overview = overviewSection(analysis, request);
  const d10 = chart.charts.D10;
  const d10Text = d10
    ? `The supporting work chart begins in ${signEnglish(d10.ascendant.rashi)}, supporting the vocational reading alongside the business areas.`
    : "No supporting work chart is available in the supplied calculation.";
  const sections: InsightSection[] = [
    overview,
    paragraphsSection("business", "Business", [
      ...houseReadingParagraphs(
        analysis,
        [2, 7, 10, 11],
        "Business potential is read from your money and family area, partnership area, public-life area, and gains area, with the supporting work chart and current life phase.",
      ),
      { heading: "Supporting work chart", body: d10Text },
    ]),
    planetsSection(analysis, ["Budha", "Guru", "Shukra", "Shani"]),
    dashasSection(analysis, false),
  ];
  return baseReport(
    request.product,
    `${namePrefix(request)}Business in simple words`,
    chartSummary(overview, "Business prospects are read from your money, partnership, public-life, and gains areas together with your current life phase."),
    sections,
    buildGuidance(analysis, [
      "Assess partnerships and expansion against your partnership and gains areas rather than one placement alone.",
    ]),
    buildCautions(chart, analysis),
    {
      headline: headline(analysis),
      points: [
        naturePoint(analysis),
        areaPoint(analysis, 11, "Money and gains"),
        areaPoint(analysis, 10, "Work"),
        areaPoint(analysis, 7, "Partnership"),
        nowPoint(analysis),
        watchPoint(analysis),
      ],
    },
    sourcesForProduct(request.product, chart),
  );
}

function examReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request, payload } = context;
  const chart = requireChart(request);
  const overview = overviewSection(analysis, request);
  const sections: InsightSection[] = [
    overview,
    paragraphsSection("education", "Learning and exams", [
      ...houseReadingParagraphs(analysis, [4, 5], "Learning is read from your home-and-foundations area and your creativity area, with Mercury for learning and Jupiter for wisdom."),
    ]),
    planetsSection(analysis, ["Budha", "Guru", "Chandra", "Shani"]),
    dashasSection(analysis, false),
  ];
  const examAt = typeof payload.facts.exam_at === "string" ? payload.facts.exam_at : null;
  if (examAt && payload.facts.exam_transits) {
    sections.push(...transitSections(payload.facts.exam_transits as PeriodTransitResult, "Exam-day planet movements"));
  }
  return baseReport(
    request.product,
    `${namePrefix(request)}Learning and exams in simple words`,
    chartSummary(overview, "Learning and exams are read from your home-and-foundations and creativity areas, Mercury, Jupiter, and your current life phase."),
    sections,
    buildGuidance(analysis, [
      "Favour steady revision and structured practice that matches your learning style rather than last-minute cramming.",
    ]),
    buildCautions(chart, analysis),
    {
      headline: headline(analysis),
      points: [naturePoint(analysis), areaPoint(analysis, 5, "Learning and creativity"), areaPoint(analysis, 4, "Study foundation"), nowPoint(analysis)],
    },
    sourcesForProduct(request.product, chart),
  );
}

function dashaReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request } = context;
  const chart = requireChart(request);
  const overview = overviewSection(analysis, request);
  const currentFocus = paragraphsSection("dasha_focus", "Current life phase", [
    { body: dashaFocusParagraph(analysis) },
    {
      body: "The main life phase sets the broad chapter, the sub-phase colours the current part of that chapter, and a shorter inner phase adds a finer emphasis. Exact start and end points are shown with each phase below.",
    },
  ]);
  const next = analysis.currentMahadasha
    ? analysis.chart.dashas.mahadashas.find((period) => period.start > (analysis.currentMahadasha?.end ?? ""))
    : undefined;
  const nextPoint: InsightTldrPoint = next
    ? point("Coming later", `After the current phase comes a ${lifePhaseName(next.lord)}, traditionally linked with ${joinList(grahaProfile(next.lord).gifts)}; exact timing is shown in the detailed list.`)
    : nowPoint(analysis);
  return baseReport(
    request.product,
    `${namePrefix(request)}Life phases in simple words`,
    chartSummary(overview),
    [overview, currentFocus, dashasSection(analysis, true)],
    buildGuidance(analysis),
    buildCautions(chart, analysis),
    { headline: headline(analysis), points: [nowPoint(analysis), nextPoint, naturePoint(analysis), watchPoint(analysis)] },
    sourcesForProduct(request.product, chart),
  );
}

function transitParagraph(snapshot: PeriodTransitResult["snapshots"][number], periodLabel: string): string {
  const keyNames = new Set<string>(["Surya", "Chandra", "Guru", "Shani", "Rahu", "Ketu"]);
  const highlights = snapshot.grahas
    .filter((graha) => keyNames.has(graha.graha))
    .slice(0, 5)
    .map((graha) => {
      const profile = grahaProfile(graha.graha);
      return `${profile.english} moves through ${signEnglish(graha.rashi)}, traditionally linked with ${joinList(profile.keywords.slice(0, 2))} around ${houseAreaLabel(graha.house_from_moon)}`;
    });
  const label = snapshot.label === "start" ? "At the start" : snapshot.label === "middle" ? "In the middle" : "Towards the end";
  return `${label} of this ${periodLabel} period: ${highlights.join("; ")}.`;
}

function transitSections(transits: PeriodTransitResult, title: string): InsightSection[] {
  const paragraphs: InsightParagraph[] = transits.snapshots.map((snapshot) => ({
    heading:
      snapshot.label === "start" ? "At the start" : snapshot.label === "middle" ? "In the middle" : "Towards the end",
    body: transitParagraph(snapshot, transits.period),
  }));
  const facts: InsightFact[] = [];
  for (const snapshot of transits.snapshots) {
    for (const graha of snapshot.grahas) {
      facts.push({
        label: `${snapshot.label} · ${graha.graha}`,
        value: `${graha.rashi} · ${ordinal(graha.house_from_lagna)} from Lagna · ${ordinal(graha.house_from_moon)} from Chandra${graha.retrograde ? " · retrograde" : ""}`,
      });
    }
  }
  return [
    { id: "transits", kind: "paragraphs", title, items: paragraphs },
    factsSection("transit_positions", "Planet movement positions", facts),
  ];
}

function horoscopeReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request, payload } = context;
  const chart = requireChart(request);
  const period = request.period ?? "daily";
  const transits = payload.facts.period_transits as PeriodTransitResult | undefined;
  const overview = overviewSection(analysis, request);
  const sections: InsightSection[] = [overview];
  const periodTitle = `${period.charAt(0).toUpperCase()}${period.slice(1)} planet movements`;
  if (transits) {
    sections.push(...transitSections(transits, periodTitle));
  } else {
    sections.push(paragraphsSection("transits", "Planet movements", [{ body: "No planet-movement calculation was supplied for this period." }]));
  }
  sections.push(paragraphsSection("dasha_focus", "Current life phase", [{ body: dashaFocusParagraph(analysis) }]));
  sections.push(dashasSection(analysis, false));

  const periodLabel = `${period.charAt(0).toUpperCase()}${period.slice(1)}`;
  return baseReport(
    request.product,
    `${namePrefix(request)}${periodLabel} horoscope in simple words`,
    chartSummary(overview, `This ${period} reading combines your current life phase with calculated planet movements against your birth chart.`),
    sections,
    buildGuidance(analysis, [
      "Use planet movements in this period as timing cues alongside your life phase rather than as fixed predictions for specific events.",
    ]),
    buildCautions(chart, analysis),
    {
      headline: headline(analysis),
      points: [
        point("This period", `This ${period} reading weighs planet movements through the signs against your current life phase.`),
        nowPoint(analysis),
        naturePoint(analysis),
        watchPoint(analysis),
      ],
    },
    sourcesForProduct(request.product, chart),
  );
}

function gemstonesReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request } = context;
  const chart = requireChart(request);
  const overview = overviewSection(analysis, request);
  return baseReport(
    request.product,
    `${namePrefix(request)}Gemstones in simple words`,
    chartSummary(overview, "Gemstones are selected from your rising-sign ruler, a supportive planet, and the planet ruling fortune and higher learning."),
    [
      overview,
      gemstonesSection(analysis),
      paragraphsSection("gemstone_notes", "How these stones are chosen", [
        {
          body: `The life stone follows ${planetEnglish(analysis.lagnaLord)}, the ruler of your ${signEnglish(analysis.lagnaRashi)} rising sign. The lucky stone follows a generally supportive planet for this rising sign. The fortune stone follows ${planetEnglish(lordOfHouse(analysis, 9))}, which rules fortune and higher learning here.`,
        },
      ]),
    ],
    buildGuidance(analysis),
    buildCautions(chart, analysis),
    {
      headline: headline(analysis),
      points: [gemstonePoint(analysis), naturePoint(analysis), areaPoint(analysis, 9, "Fortune"), watchPoint(analysis)],
    },
    sourcesForProduct(request.product, chart),
  );
}

function babyNameReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request, payload } = context;
  const chart = requireChart(request);
  const syllable = payload.facts.baby_name as BabyNameSyllable;
  const giveName = request.name?.trim();
  const match = giveName ? matchNamaAkshara(giveName, syllable.syllable) : "not_supplied";
  const matchLabel =
    match === "matches"
      ? "matches the calculated syllable"
      : match === "does_not_match"
        ? "does not start with the calculated syllable"
        : match === "could_not_compare"
          ? "could not be compared with the calculated syllable"
          : "no name supplied";
  const moon = grahaInHouse(analysis, "Chandra");
  const nak = nakshatraProfile(syllable.nakshatra);
  const overview = overviewSection(analysis, request);
  const facts: InsightFact[] = [
    { label: "Birth star (nakshatra)", value: `${syllable.nakshatra} (${planetEnglish(nak.lord as Graha)} ruled, deity ${nak.deity})` },
    { label: "Part (pada)", value: String(syllable.pada) },
    { label: "Recommended syllable", value: syllable.syllable },
    { label: "All part syllables", value: syllable.all_pada_syllables.join(", ") },
    { label: "Given name check", value: giveName ? `${giveName} — ${matchLabel}` : "No name supplied" },
    { label: "Moon birth star", value: `${moon.nakshatra} part ${moon.pada} — ${nak.traits}` },
  ];
  const sections: InsightSection[] = [
    overview,
    paragraphsSection("naming", "Naming guidance", [
      {
        body: `The Moon sits in the ${moon.nakshatra} birth star, part ${moon.pada}, so the traditional name syllable for this birth is "${syllable.syllable}". Names beginning with this syllable are traditionally chosen to harmonise with the Moon's birth star.`,
      },
      {
        body: `The full set of syllables for ${moon.nakshatra} across its four parts is ${syllable.all_pada_syllables.join(", ")}; the calculated part for this chart is ${syllable.pada}. ${nak.traits.charAt(0).toUpperCase()}${nak.traits.slice(1)}.`,
      },
    ]),
    factsSection("nama_akshara", "Name syllable facts", facts),
  ];
  return baseReport(
    request.product,
    `${namePrefix(request)}Baby name guidance in simple words`,
    `The Moon's birth star gives the traditional naming syllable "${syllable.syllable}".`,
    sections,
    buildGuidance(analysis, [
      `Choose a name that begins with "${syllable.syllable}" or a closely related soft sound if the family naming tradition allows it.`,
    ]),
    buildCautions(chart, analysis),
    {
      headline: headline(analysis),
      points: [
        point("Name syllable", `The traditional starting syllable for this birth star is "${syllable.syllable}".`),
        birthStarPoint(analysis),
        naturePoint(analysis),
      ],
    },
    sourcesForProduct(request.product, chart),
  );
}

function doshaProductReport(context: ReportContext, product: "mangal_dosha" | "kaal_sarp" | "sade_sati"): InsightReport {
  const { request } = context;
  const chart = requireChart(request);
  const evaluationUtc = request.evaluation_utc ?? chart.dashas.evaluation_at;
  const analysis = analyzeChart(chart);
  const allDoshas = doshaItems(chart, evaluationUtc);
  const selected = allDoshas.filter((item) => item.key === product);
  const overview = overviewSection(analysis, request);
  const titleMap = {
    mangal_dosha: "Mars and partnership in simple words",
    kaal_sarp: "Rahu-Ketu concentration in simple words",
    sade_sati: "Saturn's long crossing in simple words",
  } as const;
  const sections: InsightSection[] = [
    overview,
    { id: "doshas", kind: "doshas", title: "Patterns to handle with care", items: selected },
  ];
  if (product === "sade_sati") {
    const sade = calculateSadeSati(chart, evaluationUtc);
    const facts: InsightFact[] = [
      { label: "Checked at", value: formatDateHuman(sade.evaluation_at) },
      { label: "Moon sign", value: sade.moon_rashi },
      { label: "Saturn now in", value: sade.saturn_rashi },
      { label: "Position from Moon", value: ordinal(sade.house_from_moon) },
      { label: "Status", value: sade.active ? `Active — ${sade.phase} stage` : sade.small_panoti ? "Lighter version" : "Not active" },
    ];
    for (const period of sade.periods.slice(0, 8)) {
      facts.push({
        label: `${period.kind === "sade_sati" ? "Saturn crossing" : "Lighter Saturn phase"} · ${period.phase}`,
        value: `${formatDateHuman(period.start)} to ${formatDateHuman(period.end)} · Saturn in ${period.saturn_rashi} · ${ordinal(period.house_from_moon)} from Moon${period.current ? " · current" : ""}`,
      });
    }
    sections.push(factsSection("sade_sati_windows", "Calculated Saturn crossing windows", facts));
  }
  const shortPoint: InsightTldrPoint =
    product === "mangal_dosha"
      ? marsPoint(analysis, evaluationUtc)
      : product === "kaal_sarp"
        ? point(
            "Rahu-Ketu pattern",
            selected[0]?.status === "Not present"
              ? "This concentrated pattern is not flagged in this chart."
              : "This concentrated pattern is flagged; tradition advises steady, disciplined effort with self-awareness.",
          )
        : point(
            "Saturn crossing",
            selected[0]?.status.startsWith("Active")
              ? "Saturn's long crossing is active now; tradition advises patience, structure, and sustainable routines."
              : "Saturn's long crossing is not active now; calculated windows are listed below for reference.",
          );
  return baseReport(
    request.product,
    `${namePrefix(request)}${titleMap[product]}`,
    selected[0]?.reading ?? "",
    sections,
    buildGuidance(analysis),
    buildCautions(chart, analysis, selected),
    { headline: headline(analysis), points: [shortPoint, naturePoint(analysis), nowPoint(analysis)] },
    sourcesForProduct(request.product, chart),
  );
}

function matchingReport(context: ReportContext): InsightReport {
  const { request, payload } = context;
  const chart = requireChart(request);
  if (!request.partner) throw new InterpretError("MISSING_PARTNER", "matching requires a partner chart");
  const matching = payload.facts.matching as MatchingResult;
  const analysis = analyzeChart(chart);
  const partnerAnalysis = analyzeChart(request.partner);
  const nativeMangal = payload.facts.native_mangal as MangalDoshaResult | undefined;
  const partnerMangal = payload.facts.partner_mangal as MangalDoshaResult | undefined;
  const bandLabel = matching.band.charAt(0).toUpperCase() + matching.band.slice(1);
  const overview: InsightSection = {
    id: "overview",
    kind: "overview",
    title: "Overview",
    paragraphs: [
      `The traditional compatibility score for this pair is ${matching.total} out of ${matching.max}, in the ${bandLabel.toLowerCase()} range.`,
      `One chart rises in ${signEnglish(analysis.lagnaRashi)} with the Moon in ${signEnglish(grahaInHouse(analysis, "Chandra").rashi)}; the other rises in ${signEnglish(partnerAnalysis.lagnaRashi)} with the Moon in ${signEnglish(grahaInHouse(partnerAnalysis, "Chandra").rashi)}.`,
      matching.mangal.compatible
        ? "The Mars partnership pattern is marked compatible between the two charts in this calculation."
        : "The Mars partnership pattern is not marked compatible between the two charts; tradition gives this more weight when both charts show strong Mars patterns.",
    ],
  };
  const kootaFacts: InsightFact[] = matching.kootas.map((koota) => ({
    label: koota.name,
    value: `${koota.score} / ${koota.max} — ${koota.detail}`,
  }));
  const sections: InsightSection[] = [
    overview,
    factsSection("ashtakoot", "Eight-part compatibility breakdown", kootaFacts),
    {
      id: "doshas",
      kind: "doshas",
      title: "Mars pattern comparison",
      items: [
        {
          key: "mangal_dosha",
          name: "First chart: Mars pattern",
          status: nativeMangal ? doshaStatusLabel(nativeMangal.status) : matching.mangal.native,
          reading: nativeMangal ? mangalDoshaReading(nativeMangal) : "The Mars pattern was not calculated separately for the first chart.",
        },
        {
          key: "mangal_dosha",
          name: "Second chart: Mars pattern",
          status: partnerMangal ? doshaStatusLabel(partnerMangal.status) : matching.mangal.partner,
          reading: partnerMangal ? mangalDoshaReading(partnerMangal) : "The Mars pattern was not calculated separately for the second chart.",
        },
      ],
    },
  ];
  return baseReport(
    request.product,
    "Marriage compatibility in simple words",
    `The traditional compatibility score is ${matching.total} out of ${matching.max} (${bandLabel.toLowerCase()} range), with the Mars pattern ${matching.mangal.compatible ? "compatible" : "not compatible"} between the charts.`,
    sections,
    buildGuidance(null, [
      "Use the eight-part breakdown to understand areas of natural ease and areas that need conscious effort in the relationship.",
      matching.band === "poor" || matching.band === "average"
        ? "A modest score is traditionally treated as a prompt for patient understanding, not as a verdict on the relationship."
        : "A strong score still benefits from the practical effort and communication of both partners.",
    ]),
    buildCautions(chart, analysis, [], [
      "The compatibility score is a traditional measure and does not capture the full reality of two people's relationship.",
    ]),
    {
      headline: headline(analysis),
      points: [
        point("Overall", `The pair scores ${matching.total} out of ${matching.max} — ${bandLabel.toLowerCase()} on the traditional scale.`),
        point(
          "Mars pattern",
          matching.mangal.compatible
            ? "The Mars partnership pattern is compatible between the charts in this calculation."
            : "The Mars partnership pattern needs extra patience and honesty between the charts; traditions vary on how strictly it is judged.",
        ),
        point("Focus", "Look at the eight-part breakdown below for where ease is natural and where conscious effort helps most."),
      ],
    },
    sourcesForProduct(request.product, chart),
  );
}

type VarshphalFacts = {
  year: number;
  solar_return_utc: string;
  muntha_rashi: Rashi;
  muntha_house: number;
  annual: InterpretPayload;
};

function varshphalReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request, payload } = context;
  const annual = payload.facts.varshphal as VarshphalFacts;
  const overview = overviewSection(analysis, request);
  const munthaHouse = houseProfile(annual.muntha_house);
  const annualLagna = annual.annual?.lagna?.rashi;
  const sections: InsightSection[] = [
    overview,
    factsSection("varshphal_facts", "Annual chart facts", [
      { label: "Year", value: String(annual.year) },
      { label: "Solar return", value: formatDateHuman(annual.solar_return_utc) },
      { label: "Year marker sign (muntha)", value: `${annual.muntha_rashi} (${rashiProfile(annual.muntha_rashi).english})` },
      { label: "Year marker area", value: `${ordinal(annual.muntha_house)} — ${munthaHouse.english}` },
      { label: "Annual rising sign", value: annualLagna ? `${annualLagna} (${rashiProfile(annualLagna).english})` : "Not available" },
    ]),
    paragraphsSection("muntha", "Year theme", [
      {
        body: `The year marker falls in ${signEnglish(annual.muntha_rashi)}, in your ${houseAreaLabel(annual.muntha_house)}. Traditionally the year marker highlights ${houseAreaLabel(annual.muntha_house)} as the year's main theme.`,
      },
      {
        body: `${signEnglish(annual.muntha_rashi)} brings ${withArticle(`${rashiProfile(annual.muntha_rashi).expression} tone`)} to the year, suggesting that ${joinList(rashiProfile(annual.muntha_rashi).keywords)} shape how opportunities and responsibilities are met.`,
      },
    ]),
    dashasSection(analysis, false),
  ];
  return baseReport(
    request.product,
    `${namePrefix(request)}Year ahead in simple words`,
    `For ${annual.year}, the year marker falls in ${signEnglish(annual.muntha_rashi)}, highlighting ${houseAreaLabel(annual.muntha_house)}.`,
    sections,
    buildGuidance(analysis, [
      `Give deliberate attention to ${houseAreaLabel(annual.muntha_house)} during ${annual.year}.`,
    ]),
    buildCautions(requireChart(request), analysis),
    {
      headline: headline(analysis),
      points: [
        point("Year theme", `This year's marker is in ${signEnglish(annual.muntha_rashi)}, highlighting ${houseAreaLabel(annual.muntha_house)}.`),
        nowPoint(analysis),
        naturePoint(analysis),
      ],
    },
    sourcesForProduct(request.product, chartOrUndefined(request)),
  );
}

function chartOrUndefined(request: ProductRequest): ChartResult | undefined {
  return request.chart;
}

type AskTopic = { label: string; pattern: RegExp; houses: number[]; planets: Graha[] };

const ASK_TOPICS: AskTopic[] = [
  { label: "career", pattern: /\b(career|job|work|profession|promotion|business)\b/i, houses: [10, 6, 11], planets: ["Surya", "Shani", "Budha", "Guru"] },
  { label: "marriage", pattern: /\b(marriage|married|partner|love|relationship|spouse)\b/i, houses: [7], planets: ["Shukra", "Mangala", "Guru", "Chandra"] },
  { label: "wealth", pattern: /\b(money|wealth|finance|income|salary|debt)\b/i, houses: [2, 11, 8], planets: ["Guru", "Shukra", "Budha"] },
  { label: "education", pattern: /\b(education|study|exam|college|learning|degree)\b/i, houses: [4, 5, 9], planets: ["Budha", "Guru"] },
  { label: "health", pattern: /\b(health|illness|disease|body|wellbeing)\b/i, houses: [6, 1, 8], planets: ["Surya", "Chandra", "Shani"] },
  { label: "children", pattern: /\b(child|children|pregnancy|conception)\b/i, houses: [5], planets: ["Guru", "Chandra"] },
  { label: "property", pattern: /\b(home|house|property|land|vehicle)\b/i, houses: [4, 2], planets: ["Mangala", "Shukra", "Chandra"] },
  { label: "foreign", pattern: /\b(foreign|abroad|travel|visa|migration)\b/i, houses: [9, 12], planets: ["Rahu", "Guru"] },
  { label: "spiritual", pattern: /\b(spiritual|god|religion|meditation|dharma|moksha)\b/i, houses: [9, 12, 5], planets: ["Guru", "Ketu", "Shani"] },
];

function askQuestionReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request } = context;
  const chart = requireChart(request);
  const question = typeof context.payload.facts.question === "string" ? context.payload.facts.question : (request.question ?? "").trim();
  const topic = ASK_TOPICS.find((item) => item.pattern.test(question));
  const overview = overviewSection(analysis, request);
  const selectedTopic: AskTopic = topic ?? {
    label: "general",
    pattern: /.*/,
    houses: [1, 10, 9],
    planets: ["Surya", "Chandra", "Guru", "Shani"],
  };
  const answer: InsightParagraph[] = [
    { heading: "Your question", body: question },
    {
      heading: `Reading for ${selectedTopic.label}`,
      body: `${selectedTopic.houses.map((house) => houseBrief(analysis, house)).join(" ")} ${dashaFocusParagraph(analysis)}`,
    },
  ];
  const sections: InsightSection[] = [
    overview,
    paragraphsSection("answer", "Answer", answer),
    planetsSection(analysis, selectedTopic.planets),
    dashasSection(analysis, false),
  ];
  const firstArea = selectedTopic.houses[0] ?? 1;
  return baseReport(
    request.product,
    `${namePrefix(request)}Your question in simple words`,
    `Your question is read through ${joinList(selectedTopic.houses.map((house) => houseAreaLabel(house)))} and your current life phase.`,
    sections,
    buildGuidance(analysis),
    buildCautions(chart, analysis),
    {
      headline: headline(analysis),
      points: [areaPoint(analysis, firstArea, "Your question area"), nowPoint(analysis), naturePoint(analysis), watchPoint(analysis)],
    },
    sourcesForProduct(request.product, chart),
  );
}

function formatTimeInZone(iso: string, timeZone: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone,
    }).format(date);
  } catch {
    return iso.slice(11, 16);
  }
}

function dayReport(context: ReportContext, product: "rahukaal" | "panchanga_day"): InsightReport {
  const { request, payload } = context;
  const day = payload.facts.day as DayWindowsResult;
  const panchanga = day.daily_panchanga;
  const vara = VARA_MEANINGS[day.vara];
  const nak = nakshatraProfile(panchanga.nakshatra.nakshatra);
  const weekdayEnglish = vara?.english ?? "weekday";
  const overviewParagraphs = [
    `Traditionally this weekday is linked with ${vara?.theme ?? "the day's planetary quality"} (${weekdayEnglish}). Sunrise is around ${formatTimeInZone(day.sunrise_utc, day.timezone)} and sunset around ${formatTimeInZone(day.sunset_utc, day.timezone)} local time.`,
    `The lunar day is linked with ${tithiTheme(panchanga.tithi.number)}, and the Moon's birth star for the day is ${panchanga.nakshatra.nakshatra}, part ${panchanga.nakshatra.pada} (${nak.traits}).`,
  ];
  const overview: InsightSection = { id: "overview", kind: "overview", title: "Overview", paragraphs: overviewParagraphs };
  const windowFacts: InsightFact[] = day.windows.map((window) => ({
    label: window.name === "rahu_kaal" ? "Rahu Kaal" : window.name === "yamaganda" ? "Yamaganda" : "Gulika",
    value: `${window.name} · ${formatTimeInZone(window.start_utc, day.timezone)} – ${formatTimeInZone(window.end_utc, day.timezone)} local time`,
  }));
  const panchangaFactItems: InsightFact[] = [
    { label: "Lunar day (tithi)", value: `${pakshaLabel(panchanga.tithi.paksha)} ${panchanga.tithi.name} — ${tithiTheme(panchanga.tithi.number)}; ends ${formatTimeInZone(panchanga.tithi.ends_at_utc, day.timezone)} local` },
    { label: "Birth star (nakshatra)", value: `${panchanga.nakshatra.nakshatra} part ${panchanga.nakshatra.pada} — ${nak.traits}; ends ${formatTimeInZone(panchanga.nakshatra.ends_at_utc, day.timezone)} local` },
    { label: "Day pattern (nitya yoga)", value: `${panchangaYogaMeaning(panchanga.yoga.name)} Ends ${formatTimeInZone(panchanga.yoga.ends_at_utc, day.timezone)} local.` },
    { label: "Half-day period (karana)", value: `${karanaMeaning(panchanga.karana.name)} Ends ${formatTimeInZone(panchanga.karana.ends_at_utc, day.timezone)} local.` },
  ];
  const sections: InsightSection[] = [
    overview,
    factsSection("day_windows", product === "rahukaal" ? "Difficult windows and day timings" : "Day windows", windowFacts),
    factsSection("daily_panchanga", "Daily birth-day calendar", panchangaFactItems),
  ];
  const caution =
    product === "rahukaal"
      ? "The traditionally difficult windows are calculated for the supplied date, timezone, and coordinates."
      : "Daily calendar values are calculated for the supplied date, timezone, and coordinates; end times can shift slightly with location.";
  return baseReport(
    product,
    product === "rahukaal" ? "Day windows in simple words" : "Daily calendar in simple words",
    overviewParagraphs[0] ?? "",
    sections,
    [
      product === "rahukaal"
        ? "Traditionally, important beginnings and travel are avoided inside the traditionally difficult windows listed below, with the day's other patterns weighed alongside."
        : "Use the lunar day, birth star, day pattern, and half-day period as traditional day-quality cues alongside the actual task at hand.",
    ],
    [caution],
    {
      headline: `A ${weekdayEnglish} day in simple words.`,
      points: [
        point("Day quality", `Traditionally linked with ${vara?.theme ?? "the day's planetary quality"}.`),
        point("Birth star", `The Moon's star for the day is ${panchanga.nakshatra.nakshatra}, described as ${nak.traits}.`),
        point("Lunar day", `Linked with ${tithiTheme(panchanga.tithi.number)}.`),
        point("Timings", "Sunrise, sunset, and the traditionally difficult windows are listed in the facts below."),
      ],
    },
    sourcesForProduct(product),
  );
}

export function buildStructuredReport(request: ProductRequest, payload: ProductPayload): InsightReport {
  const context: ReportContext = { request, payload };
  const product = request.product;

  if (product === "rahukaal" || product === "panchanga_day") return dayReport(context, product);
  if (product === "matching") return matchingReport(context);

  const chart = requireChart(request);
  const analysis = analyzeChart(chart);

  switch (product) {
    case "kundli": {
      const at = request.evaluation_utc ?? chart.dashas.evaluation_at;
      const guide = buildLifeGuide(analysis, at, {
        mangal: calculateMangalDosha(chart),
        kaalSarp: calculateKaalSarp(chart),
        sadeSati: calculateSadeSati(chart, at),
        gemstones: gemstoneItems(analysis),
      });
      return { ...kundliReport(context, analysis, "kundli"), guide };
    }
    case "life_report":
      return kundliReport(context, analysis, "life_report");
    case "brihat_kundli":
      return kundliReport(context, analysis, "brihat_kundli");
    case "ascendant":
      return ascendantProductReport(context, analysis);
    case "career":
      return careerReport(context, analysis);
    case "love":
      return loveReport(context, analysis);
    case "business":
      return businessReport(context, analysis);
    case "exam":
      return examReport(context, analysis);
    case "dasha_phal":
      return dashaReport(context, analysis);
    case "gochar":
      return horoscopeReport(context, analysis);
    case "horoscope":
      return {
        ...horoscopeReport(context, analysis),
        guide: buildHoroscopeGuide(analysis, request.period ?? "daily", payload.facts.period_transits as PeriodTransitResult | undefined),
      };
    case "gemstones":
      return gemstonesReport(context, analysis);
    case "baby_name":
      return babyNameReport(context, analysis);
    case "mangal_dosha":
    case "kaal_sarp":
    case "sade_sati":
      return doshaProductReport(context, product);
    case "varshphal":
      return varshphalReport(context, analysis);
    case "ask_question":
      return askQuestionReport(context, analysis);
    default:
      return kundliReport(context, analysis, "kundli");
  }
}

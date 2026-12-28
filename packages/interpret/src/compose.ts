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
  type InsightSubsection,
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
import { yogaKnowledge } from "./knowledge/yogas.ts";
import {
  analyzeChart,
  buildDashaReadings,
  buildLagnaSubsections,
  buildNakshatraSubsections,
  buildPlanetReadings,
  currentDashaSentence,
  formatDateHuman,
  formatDashaRange,
  grahaInHouse,
  grahaPlacementPhrase,
  houseInfo,
  joinList,
  lordOfHouse,
  withArticle,
  type ChartAnalysis,
} from "./reading.ts";

type ReportContext = {
  request: ProductRequest;
  payload: ProductPayload;
};

function requireChart(request: ProductRequest): ChartResult {
  if (!request.chart) throw new InterpretError("MISSING_CHART", `${request.product} requires a natal chart`);
  return request.chart;
}

function namePrefix(request: ProductRequest): string {
  const name = request.name?.trim();
  return name ? `${name}'s ` : "";
}

function overviewParagraphs(analysis: ChartAnalysis, request: ProductRequest): string[] {
  const lagna = rashiProfile(analysis.lagnaRashi);
  const moon = grahaInHouse(analysis, "Chandra");
  const moonNak = nakshatraProfile(moon.nakshatra);
  const paragraphs: string[] = [];

  const nativeName = request.name?.trim();
  const subject = nativeName ? `${nativeName}'s chart` : "This chart";
  paragraphs.push(
    `${subject} has ${lagna.rashi} (${lagna.english}) rising with the ${analysis.lagnaNakshatra} nakshatra, pada ${analysis.lagnaPada}. The rising sign gives the chart ${withArticle(`${lagna.expression} tone`)}, anchored in ${joinList(lagna.keywords)}.`,
  );
  paragraphs.push(
    `Chandra is placed in ${moon.rashi} (${rashiProfile(moon.rashi).english}) in the ${ordinal(moon.house)} house and in ${moon.nakshatra} nakshatra, pada ${moon.pada}. The mind is traditionally described as ${moonNak.traits}.`,
  );
  paragraphs.push(currentDashaSentence(analysis));

  const presentYogas = analysis.chart.yogas.filter((yoga) => yoga.status === "present").map((yoga) => yoga.name);
  if (presentYogas.length > 0) {
    paragraphs.push(`Calculated yoga combinations marked present include ${joinList(presentYogas)}.`);
  }
  return paragraphs;
}

function overviewSection(analysis: ChartAnalysis, request: ProductRequest): InsightSection {
  return {
    id: "overview",
    kind: "overview",
    title: "Overview",
    paragraphs: overviewParagraphs(analysis, request),
  };
}

function ascendantSection(analysis: ChartAnalysis): InsightSection {
  return {
    id: "ascendant",
    kind: "ascendant",
    title: "Ascendant Predictions",
    rashi: analysis.lagnaRashi,
    lord: analysis.lagnaLord,
    subsections: buildLagnaSubsections(analysis),
  };
}

function nakshatraSection(analysis: ChartAnalysis): InsightSection {
  return {
    id: "nakshatra",
    kind: "subsections",
    title: "Nakshatra Influences",
    items: buildNakshatraSubsections(analysis),
  };
}

function planetsSection(analysis: ChartAnalysis, filter?: readonly Graha[]): InsightSection {
  const items = buildPlanetReadings(analysis, filter);
  return {
    id: "planets",
    kind: "planets",
    title: "Planetary Predictions",
    items,
  };
}

function dashasSection(analysis: ChartAnalysis, all = true): InsightSection {
  return {
    id: "dashas",
    kind: "dashas",
    title: "Vimshottari Dasha Predictions",
    items: buildDashaReadings(analysis, { all }),
  };
}

function yogaItems(analysis: ChartAnalysis): InsightYogaReading[] {
  return analysis.chart.yogas
    .filter((yoga) => yoga.status === "present" || yoga.status === "indeterminate")
    .map((yoga) => {
      const knowledge = yogaKnowledge(yoga.rule_id, yoga.name);
      const effect =
        yoga.status === "indeterminate"
          ? `Birth-time precision leaves this combination indeterminate; if present, it ${knowledge.effect.charAt(0).toLowerCase()}${knowledge.effect.slice(1)}`
          : knowledge.effect;
      return {
        rule_id: yoga.rule_id,
        name: yoga.name,
        status: yoga.status,
        definition: knowledge.definition,
        effect,
      };
    });
}

function yogasSection(analysis: ChartAnalysis): InsightSection {
  return {
    id: "yogas",
    kind: "yogas",
    title: "Yoga Combinations",
    items: yogaItems(analysis),
  };
}

function doshaStatusLabel(status: string): string {
  switch (status) {
    case "present":
      return "Present";
    case "absent":
      return "Not present";
    case "cancelled":
      return "Cancelled / mitigated";
    case "indeterminate":
      return "Indeterminate";
    default:
      return status;
  }
}

function mangalDoshaReading(result: MangalDoshaResult): string {
  if (result.status === "absent") {
    return `Mangala is placed in the ${ordinal(result.houses_from_lagna)} house from Lagna, the ${ordinal(result.houses_from_moon)} house from Chandra, and the ${ordinal(result.houses_from_venus)} house from Shukra. None of the checked reference placements fall in the classical Mangal Dosha houses (1, 4, 7, 8, 12), so Mangal Dosha is not indicated.`;
  }
  const refs = result.manglik_references.length > 0 ? result.manglik_references.join(", ") : "none";
  const base = `Mangala is placed in the ${ordinal(result.houses_from_lagna)} house from Lagna, the ${ordinal(result.houses_from_moon)} house from Chandra, and the ${ordinal(result.houses_from_venus)} house from Shukra; the flagged reference points are ${refs}. Traditional readings treat this as a drive-and-friction signature in partnership that is best handled with patience, honesty, and respect for differences.`;
  if (result.status === "cancelled") {
    return `${base} The calculation applies these mitigations: ${joinList(result.cancellations)}.`;
  }
  if (result.status === "indeterminate") {
    return `${base} Because the birth time is uncertain, this result is marked indeterminate.`;
  }
  return base;
}

function kaalSarpReading(result: KaalSarpResult): string {
  if (result.status === "absent") {
    return "The classical condition for Kaal Sarp Dosha — all seven classical grahas falling within one arc of the Rahu-Ketu axis — is not met in this chart, so Kaal Sarp Dosha is not indicated.";
  }
  const typePhrase = result.type ? ` in the ${result.type} configuration` : "";
  const base = `The seven classical grahas fall on one side of the Rahu-Ketu axis${typePhrase}, with Rahu in the ${ordinal(result.rahu_house)} house. Traditionally this is read as an intense, karmically charged pattern that rewards discipline, self-awareness, and steady effort over shortcuts.`;
  if (result.status === "indeterminate") {
    return `${base} Because the birth time is uncertain, this result is marked indeterminate.`;
  }
  return base;
}

function sadeSatiReading(result: SadeSatiResult): string {
  const periods = result.periods
    .filter((period) => period.current || period.start > result.evaluation_at)
    .slice(0, 4)
    .map(
      (period) =>
        `${period.kind === "sade_sati" ? "Sade Sati" : "small panoti"} ${period.phase} phase ${formatDateHuman(period.start)} to ${formatDateHuman(period.end)}${period.current ? " (current)" : ""}`,
    );
  const future = periods.length > 0 ? ` Calculated upcoming windows: ${periods.join("; ")}.` : "";

  if (result.active) {
    return `Sade Sati is active at the evaluation date (${formatDateHuman(result.evaluation_at)}). Shani is transiting ${result.saturn_rashi}, the ${ordinal(result.house_from_moon)} house from Chandra, in the ${result.phase} phase. Traditionally this is a period of structure, responsibility, and gradual maturation; patience and sustainable routines matter more than sudden reactions.${future}`;
  }
  if (result.small_panoti) {
    return `Sade Sati is not active at the evaluation date (${formatDateHuman(result.evaluation_at)}), but Shani is transiting the ${ordinal(result.house_from_moon)} house from Chandra, which is traditionally read as a small panoti phase.${future}`;
  }
  return `Sade Sati is not active at the evaluation date (${formatDateHuman(result.evaluation_at)}). Shani is transiting ${result.saturn_rashi}, the ${ordinal(result.house_from_moon)} house from Chandra, outside the three-house Sade Sati belt.${future}`;
}

function doshaItems(chart: ChartResult, evaluationUtc: string): InsightDoshaReading[] {
  const mangal = calculateMangalDosha(chart);
  const kaal = calculateKaalSarp(chart);
  const sade = calculateSadeSati(chart, evaluationUtc);
  const sadeStatus = sade.active
    ? `Active — ${sade.phase} phase`
    : sade.small_panoti
      ? "Not active — small panoti"
      : "Not active";
  return [
    {
      key: "mangal_dosha",
      name: "Manglik Dosha",
      status: doshaStatusLabel(mangal.status),
      reading: mangalDoshaReading(mangal),
    },
    {
      key: "kaal_sarp",
      name: "Kaal Sarp Dosha",
      status: doshaStatusLabel(kaal.status),
      reading: kaalSarpReading(kaal),
    },
    {
      key: "sade_sati",
      name: "Sade Sati",
      status: sadeStatus,
      reading: sadeSatiReading(sade),
    },
  ];
}

function doshasSection(chart: ChartResult, evaluationUtc: string, keys?: readonly string[]): InsightSection {
  const items = doshaItems(chart, evaluationUtc).filter((item) => !keys || keys.includes(item.key));
  return {
    id: "doshas",
    kind: "doshas",
    title: "Dosha Analysis",
    items,
  };
}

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
    const houses = joinList(chosen.lordships.map((house) => ordinal(house)));
    return {
      graha: chosen.graha,
      rationale: `${chosen.graha} rules the ${houses} house${chosen.lordships.length > 1 ? "s" : ""} and is read as a functional ${chosen.role} for ${analysis.lagnaRashi} rising, so its gemstone is suggested as the lucky stone.`,
    };
  }

  const fallback = grahaInHouse(analysis, fortune);
  return {
    graha: fallback.graha,
    rationale: `${fallback.graha} rules the 9th house of fortune for ${analysis.lagnaRashi} rising and is the closest supportive planet available for a lucky stone in this chart.`,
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
  };
}

function gemstoneItems(analysis: ChartAnalysis): InsightGemstoneReading[] {
  const lagna = analysis.lagnaLord;
  const lagnaRashi = rashiProfile(analysis.lagnaRashi);
  const ninth = houseInfo(analysis, 9);
  const lucky = luckyPlanet(analysis);
  return [
    gemstoneCard(
      "life",
      `Life stone for ${lagnaRashi.rashi} (${lagnaRashi.english} Lagna)`,
      lagna,
      `The rising sign is ${lagnaRashi.rashi} (${lagnaRashi.english}), ruled by ${lagna}, so the traditional life stone is the gem of ${lagna}.`,
    ),
    gemstoneCard(
      "lucky",
      `Lucky stone for ${lagnaRashi.rashi} (${lagnaRashi.english})`,
      lucky.graha,
      lucky.rationale,
    ),
    gemstoneCard(
      "fortune",
      `Fortune stone for ${lagnaRashi.rashi} (${lagnaRashi.english})`,
      ninth.lord,
      `The 9th house of bhagya falls in ${ninth.rashi} (${rashiProfile(ninth.rashi).english}) and is ruled by ${ninth.lord}, whose gemstone is the traditional fortune stone.`,
    ),
  ];
}

function gemstonesSection(analysis: ChartAnalysis): InsightSection {
  return {
    id: "gemstones",
    kind: "gemstones",
    title: "Gemstone Recommendations",
    items: gemstoneItems(analysis),
  };
}

function panchangaFacts(chart: ChartResult): InsightFact[] {
  const p = chart.panchanga;
  const birth = chart.birth_input;
  const vara = VARA_MEANINGS[p.vara.name];
  const nakshatra = nakshatraProfile(p.nakshatra.nakshatra);
  const localDate = birth.local_datetime.slice(0, 10);
  const localTime = birth.local_datetime.slice(11, 16);
  return [
    {
      label: "Date & time of birth",
      value: `${formatDateHuman(localDate)} at ${localTime} (${birth.timezone})`,
    },
    {
      label: "Birth coordinates",
      value: `${birth.latitude.toFixed(4)}°, ${birth.longitude.toFixed(4)}°`,
    },
    {
      label: "Tithi",
      value: `${pakshaLabel(p.tithi.paksha)} ${p.tithi.name} — a day traditionally linked to ${tithiTheme(p.tithi.number)}.`,
    },
    {
      label: "Vara",
      value: `${p.vara.name} (${vara?.planet ?? "day lord"}) — ${vara?.theme ?? "the day's planetary quality"}.`,
    },
    {
      label: "Nakshatra",
      value: `${p.nakshatra.nakshatra} pada ${p.nakshatra.pada}, lord ${p.nakshatra.lord} — ${nakshatra.traits}.`,
    },
    { label: "Yoga", value: `${p.yoga.name} — ${panchangaYogaMeaning(p.yoga.name)}` },
    { label: "Karana", value: `${p.karana.name} — ${karanaMeaning(p.karana.name)}` },
  ];
}

function birthPanchangaSection(chart: ChartResult): InsightSection {
  return {
    id: "panchanga",
    kind: "facts",
    title: "Birth Panchanga & Basics",
    items: panchangaFacts(chart),
  };
}

function strengthsSection(analysis: ChartAnalysis): InsightSection | null {
  const entries = analysis.chart.strengths.shadbala.grahas;
  if (entries.length === 0) return null;
  const items: InsightFact[] = entries.map((entry) => ({
    label: `${entry.graha} Shadbala`,
    value: `${entry.total.toFixed(0)} against a required ${entry.required.toFixed(0)} (ratio ${entry.ratio.toFixed(2)})`,
  }));
  return {
    id: "strengths",
    kind: "facts",
    title: "Calculated Strengths",
    items,
  };
}

function vargaSubsections(analysis: ChartAnalysis): InsightSubsection[] {
  const { chart } = analysis;
  const capture = (id: "D9" | "D10", label: string, purpose: string): InsightSubsection | null => {
    const varga = chart.charts[id];
    if (!varga) return null;
    const ascendant = varga.ascendant.rashi;
    const placements = varga.placements
      .map((placement) => `${placement.graha} in ${placement.rashi} (house ${placement.house})`)
      .join("; ");
    return {
      title: label,
      body: `${label} rises in ${ascendant} (${rashiProfile(ascendant).english}). ${purpose}${placements ? ` Calculated placements: ${placements}.` : ""}`,
    };
  };
  return [
    capture(
      "D9",
      "D9 Navamsa",
      "The Navamsa is traditionally read for inner strength, dharma, and the subtler side of marriage and partnership.",
    ),
    capture(
      "D10",
      "D10 Dashamsa",
      "The Dashamsa is traditionally read for vocation, public work, and the direction of career effort.",
    ),
  ].filter((item): item is InsightSubsection => item !== null);
}

function vargasSection(analysis: ChartAnalysis): InsightSection | null {
  const items = vargaSubsections(analysis);
  if (items.length === 0) return null;
  return { id: "vargas", kind: "subsections", title: "Divisional Charts", items };
}

function houseBrief(analysis: ChartAnalysis, house: number): string {
  const h = houseInfo(analysis, house);
  const lord = grahaInHouse(analysis, h.lord);
  const parts = [
    `The ${ordinal(house)} house (${houseProfile(house).english}) falls in ${h.rashi} (${rashiProfile(h.rashi).english}), ruled by ${h.lord}, placed in the ${ordinal(lord.house)} house in ${lord.rashi}.`,
    `This links ${houseProfile(house).focus} with ${houseProfile(lord.house).focus}.`,
  ];
  if (h.occupants.length > 0) {
    parts.push(
      `${joinList(h.occupants)} occupy this house directly, bringing ${joinList(h.occupants.map((graha) => grahaProfile(graha).keywords.slice(0, 2).join(" and ")))} into the matter.`,
    );
  } else {
    parts.push("No graha occupies the house directly, so its lord is the main indicator to follow.");
  }
  return parts.join(" ");
}

function houseReadingParagraphs(analysis: ChartAnalysis, houses: readonly number[], lead: string): InsightParagraph[] {
  const paragraphs: InsightParagraph[] = [{ body: lead }];
  for (const house of houses) {
    paragraphs.push({
      heading: `${ordinal(house)} house — ${houseProfile(house).english}`,
      body: houseBrief(analysis, house),
    });
  }
  paragraphs.push({ heading: "Current period", body: dashaFocusParagraph(analysis) });
  return paragraphs;
}

function dashaFocusParagraph(analysis: ChartAnalysis): string {
  const md = analysis.currentMahadasha;
  if (!md) return currentDashaSentence(analysis);
  const lord = grahaProfile(md.lord);
  const ad = analysis.currentAntardasha;
  const adText = ad ? ` with ${ad.lord} Antardasha (${formatDashaRange(ad)})` : "";
  return `${currentDashaSentence(analysis)} The ${md.lord} Mahadasha (${formatDashaRange(md)}) brings ${lord.gifts.join("; ")} into focus${adText}, asking for care around ${lord.challenges.join("; ")}.`;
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

function buildGuidance(analysis: ChartAnalysis | null, extra: readonly string[] = []): string[] {
  const items: string[] = [...extra];
  if (analysis) {
    const lagna = rashiProfile(analysis.lagnaRashi);
    items.push(
      `With ${lagna.rashi} rising, routines that support ${joinList(lagna.keywords)} are traditionally favoured.`,
    );
    const md = analysis.currentMahadasha;
    if (md) {
      const lord = grahaProfile(md.lord);
      items.push(
        `During the current ${md.lord} Mahadasha, lean into ${lord.gifts[0]} while pacing ${lord.challenges[0]}.`,
      );
    }
    const life = grahaProfile(analysis.lagnaLord).gemstone;
    items.push(
      `The traditional life stone for ${analysis.lagnaRashi} rising is ${life.name} (${life.english}); treat gemstones as a cultural-spiritual practice rather than a guaranteed outcome.`,
    );
  }
  if (items.length === 0) items.push("Read every indication alongside the whole chart and current period rather than in isolation.");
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
        items.push(`${info.graha} is combust in ${info.rashi}; read its indications with patience and supporting factors.`);
      }
      if (info.dignity.includes("neecha")) {
        items.push(`${info.graha} is debilitated in ${info.rashi}; its gifts traditionally need conscious cultivation.`);
      }
    }
  }
  for (const dosha of doshas) {
    if (dosha.status === "Present" || dosha.status === "Indeterminate") {
      items.push(`${dosha.name} is marked ${dosha.status.toLowerCase()}; weigh it with the whole chart and dasha rather than as a standalone verdict.`);
    }
  }
  if (chart?.uncertainty && chart.uncertainty.unstable.length > 0) {
    items.push(
      `Birth-time uncertainty affects ${joinList(chart.uncertainty.unstable)}; lagna-dependent readings are marked accordingly.`,
    );
  }
  if (items.length === 0) {
    items.push("No major calculated affliction stands out, but every indication still depends on the whole chart and dasha.");
  }
  return [...new Set(items)].slice(0, 6);
}

function qualifications(): string[] {
  return [
    "Traditional Parashari Jyotish interpretation assembled deterministically from calculated chart facts; it is not a scientific forecast.",
    "Health, financial, legal, and relationship themes are traditional indications only and should not replace advice from qualified professionals.",
  ];
}

function baseReport(
  product: ProductId,
  title: string,
  summary: string,
  sections: InsightSection[],
  guidance: string[],
  cautions: string[],
): InsightReport {
  return {
    schema_version: INSIGHT_SCHEMA_VERSION,
    product,
    title,
    summary,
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

function kundliReport(context: ReportContext, analysis: ChartAnalysis, variant: "kundli" | "life_report" | "brihat_kundli"): InsightReport {
  const { request } = context;
  const { chart } = request;
  if (!chart) throw new InterpretError("MISSING_CHART", `${request.product} requires a natal chart`);
  const overview = overviewSection(analysis, request);
  const doshas = doshaItems(chart, request.evaluation_utc ?? chart.dashas.evaluation_at);
  const sections: InsightSection[] = [
    overview,
    ascendantSection(analysis),
    nakshatraSection(analysis),
    planetsSection(analysis),
    yogasSection(analysis),
    doshasSection(chart, request.evaluation_utc ?? chart.dashas.evaluation_at),
    dashasSection(analysis, true),
  ];

  if (variant === "life_report" || variant === "brihat_kundli") {
    sections.push(
      subsectionsSection("life_areas", "Life Areas", [
        { title: "Career & Public Life", body: `${houseBrief(analysis, 10)} ${houseBrief(analysis, 11)}` },
        { title: "Relationships & Partnership", body: houseBrief(analysis, 7) },
        { title: "Wealth & Resources", body: `${houseBrief(analysis, 2)} ${houseBrief(analysis, 11)}` },
        {
          title: "Health & Wellbeing",
          body: `${houseBrief(analysis, 6)} Traditional health indications are lifestyle themes, not a medical diagnosis.`,
        },
        {
          title: "Education & Spiritual Life",
          body: `${houseBrief(analysis, 4)} ${houseBrief(analysis, 5)} ${houseBrief(analysis, 9)}`,
        },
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

  const titleSuffix = variant === "life_report" ? "Life Report" : variant === "brihat_kundli" ? "Brihat Kundli Reading" : "Kundli Reading";
  const title = `${namePrefix(request)}${titleSuffix}`;
  return baseReport(
    request.product,
    title,
    chartSummary(overview),
    sections,
    buildGuidance(analysis),
    buildCautions(chart, analysis, doshas),
  );
}

function ascendantProductReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request } = context;
  const { chart } = request;
  if (!chart) throw new InterpretError("MISSING_CHART", "ascendant requires a natal chart");
  const overview = overviewSection(analysis, request);
  const sections = [overview, ascendantSection(analysis), nakshatraSection(analysis)];
  return baseReport(
    request.product,
    `${namePrefix(request)}Ascendant Reading`,
    chartSummary(overview),
    sections,
    buildGuidance(analysis),
    buildCautions(chart, analysis),
  );
}

function careerReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request } = context;
  const { chart } = request;
  if (!chart) throw new InterpretError("MISSING_CHART", "career requires a natal chart");
  const overview = overviewSection(analysis, request);
  const tenth = houseInfo(analysis, 10);
  const d10 = chart.charts.D10;
  const d10Text = d10
    ? `The D10 Dashamsa rises in ${d10.ascendant.rashi} (${rashiProfile(d10.ascendant.rashi).english}), adding its own vocational tone to the career reading.`
    : "No D10 chart is available in the supplied calculation.";
  const sections: InsightSection[] = [
    overview,
    paragraphsSection("career", "Career Indications", [
      ...houseReadingParagraphs(analysis, [10, 6, 11], `The 10th house is ${tenth.rashi} (${rashiProfile(tenth.rashi).english}), ruled by ${tenth.lord}.`),
      { heading: "D10 Dashamsa", body: d10Text },
    ]),
    planetsSection(analysis, ["Surya", "Budha", "Shani", "Guru"]),
    dashasSection(analysis, false),
    yogasSection(analysis),
  ];
  return baseReport(
    request.product,
    `${namePrefix(request)}Career Reading`,
    chartSummary(overview, `Career is read primarily from the 10th house, its lord, the D10 chart, and the current dasha.`),
    sections,
    buildGuidance(analysis, [
      `Professional growth is traditionally supported by working with the strengths of ${tenth.lord}, the lord of the 10th house.`,
    ]),
    buildCautions(chart, analysis),
  );
}

function loveReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request } = context;
  const { chart } = request;
  if (!chart) throw new InterpretError("MISSING_CHART", "love requires a natal chart");
  const overview = overviewSection(analysis, request);
  const seventh = houseInfo(analysis, 7);
  const d9 = chart.charts.D9;
  const d9Text = d9
    ? `The D9 Navamsa rises in ${d9.ascendant.rashi} (${rashiProfile(d9.ascendant.rashi).english}), which traditionally refines the inner side of partnership.`
    : "No D9 chart is available in the supplied calculation.";
  const doshas = doshaItems(chart, request.evaluation_utc ?? chart.dashas.evaluation_at).filter(
    (item) => item.key === "mangal_dosha",
  );
  const sections: InsightSection[] = [
    overview,
    paragraphsSection("relationship", "Relationship Indications", [
      ...houseReadingParagraphs(analysis, [7], `The 7th house of partnership is ${seventh.rashi} (${rashiProfile(seventh.rashi).english}), ruled by ${seventh.lord}.`),
      { heading: "D9 Navamsa", body: d9Text },
    ]),
    planetsSection(analysis, ["Shukra", "Mangala", "Chandra", "Guru"]),
    { id: "doshas", kind: "doshas", title: "Dosha Analysis", items: doshas },
    dashasSection(analysis, false),
  ];
  return baseReport(
    request.product,
    `${namePrefix(request)}Relationship Reading`,
    chartSummary(overview, `Partnership is read from the 7th house, its lord, Shukra, the D9 chart, Mangal Dosha, and dasha timing.`),
    sections,
    buildGuidance(analysis, [
      `In relationships, the 7th lord ${seventh.lord} is the key planet to understand and work with consciously.`,
    ]),
    buildCautions(chart, analysis, doshas),
  );
}

function businessReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request } = context;
  const { chart } = request;
  if (!chart) throw new InterpretError("MISSING_CHART", "business requires a natal chart");
  const overview = overviewSection(analysis, request);
  const d10 = chart.charts.D10;
  const d10Text = d10
    ? `The D10 Dashamsa rises in ${d10.ascendant.rashi}, supporting the vocational reading alongside the business houses.`
    : "No D10 chart is available in the supplied calculation.";
  const sections: InsightSection[] = [
    overview,
    paragraphsSection("business", "Business Indications", [
      ...houseReadingParagraphs(
        analysis,
        [2, 7, 10, 11],
        "Business potential is read from the 2nd, 7th, 10th, and 11th houses, their lords, and the D10 chart.",
      ),
      { heading: "D10 Dashamsa", body: d10Text },
    ]),
    planetsSection(analysis, ["Budha", "Guru", "Shukra", "Shani"]),
    dashasSection(analysis, false),
  ];
  return baseReport(
    request.product,
    `${namePrefix(request)}Business Reading`,
    chartSummary(overview, "Business prospects are read from the 2nd, 7th, 10th, and 11th houses with the current dasha."),
    sections,
    buildGuidance(analysis, [
      "Assess partnerships and expansion against the 7th and 11th house indications rather than one placement alone.",
    ]),
    buildCautions(chart, analysis),
  );
}

function examReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request, payload } = context;
  const { chart } = request;
  if (!chart) throw new InterpretError("MISSING_CHART", "exam requires a natal chart");
  const overview = overviewSection(analysis, request);
  const sections: InsightSection[] = [
    overview,
    paragraphsSection("education", "Education & Exam Indications", [
      ...houseReadingParagraphs(analysis, [4, 5], "Education is read from the 4th and 5th houses, with Budha for learning and Guru for wisdom."),
    ]),
    planetsSection(analysis, ["Budha", "Guru", "Chandra", "Shani"]),
    dashasSection(analysis, false),
  ];
  const examAt = typeof payload.facts.exam_at === "string" ? payload.facts.exam_at : null;
  if (examAt && payload.facts.exam_transits) {
    sections.push(...transitSections(payload.facts.exam_transits as PeriodTransitResult, "Exam-day Transits"));
  }
  return baseReport(
    request.product,
    `${namePrefix(request)}Education & Exam Reading`,
    chartSummary(overview, "Education and exams are read from the 4th and 5th houses, Budha, Guru, and the current dasha."),
    sections,
    buildGuidance(analysis, [
      "Favour steady revision and structured practice that matches the chart's learning style rather than last-minute cramming.",
    ]),
    buildCautions(chart, analysis),
  );
}

function dashaReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request } = context;
  const { chart } = request;
  if (!chart) throw new InterpretError("MISSING_CHART", "dasha_phal requires a natal chart");
  const overview = overviewSection(analysis, request);
  const currentFocus = paragraphsSection("dasha_focus", "Current Period Focus", [
    { body: dashaFocusParagraph(analysis) },
    {
      body: "The Mahadasha sets the broad chapter, the Antardasha colours the current chapter within it, and the Pratyantardasha adds a shorter-term emphasis. Dates and lords below are taken directly from the calculated Vimshottari timeline.",
    },
  ]);
  return baseReport(
    request.product,
    `${namePrefix(request)}Vimshottari Dasha Reading`,
    chartSummary(overview),
    [overview, currentFocus, dashasSection(analysis, true)],
    buildGuidance(analysis),
    buildCautions(chart, analysis),
  );
}

function transitParagraph(snapshot: PeriodTransitResult["snapshots"][number], label: string): string {
  const keyNames = new Set<string>(["Surya", "Chandra", "Guru", "Shani", "Rahu", "Ketu"]);
  const highlights = snapshot.grahas
    .filter((graha) => keyNames.has(graha.graha))
    .slice(0, 5)
    .map((graha) => {
      const profile = grahaProfile(graha.graha);
      const moonHouse = houseProfile(graha.house_from_moon);
      return `${profile.sanskrit} in ${graha.rashi} (${ordinal(graha.house_from_moon)} from Chandra, ${ordinal(graha.house_from_lagna)} from Lagna) colours the mind with ${joinList(profile.keywords.slice(0, 2))} around ${moonHouse.focus}`;
    });
  return `${label} (${formatDateHuman(snapshot.evaluation_utc)}): ${highlights.join("; ")}.`;
}

function transitSections(transits: PeriodTransitResult, title: string): InsightSection[] {
  const paragraphs: InsightParagraph[] = transits.snapshots.map((snapshot) => ({
    heading: `${snapshot.label} snapshot`,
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
    factsSection("transit_positions", "Transit Positions", facts),
  ];
}

function horoscopeReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request, payload } = context;
  const { chart } = request;
  if (!chart) throw new InterpretError("MISSING_CHART", "horoscope requires a natal chart");
  const period = request.period ?? "daily";
  const transits = payload.facts.period_transits as PeriodTransitResult | undefined;
  const overview = overviewSection(analysis, request);
  const sections: InsightSection[] = [overview];
  if (transits) {
    sections.push(...transitSections(transits, `${period.charAt(0).toUpperCase()}${period.slice(1)} Transits`));
  } else {
    sections.push(paragraphsSection("transits", "Transits", [{ body: "No transit calculation was supplied for this period." }]));
  }
  sections.push(paragraphsSection("dasha_focus", "Dasha Focus", [{ body: dashaFocusParagraph(analysis) }]));
  sections.push(dashasSection(analysis, false));

  const periodLabel = `${period.charAt(0).toUpperCase()}${period.slice(1)}`;
  return baseReport(
    request.product,
    `${namePrefix(request)}${periodLabel} Horoscope`,
    chartSummary(overview, `This ${period} reading combines the current dasha with calculated transit snapshots against the natal Moon and Lagna.`),
    sections,
    buildGuidance(analysis, [
      "Use the period transits as timing cues alongside the dasha rather than as fixed predictions for specific events.",
    ]),
    buildCautions(chart, analysis),
  );
}

function gemstonesReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request } = context;
  const { chart } = request;
  if (!chart) throw new InterpretError("MISSING_CHART", "gemstones requires a natal chart");
  const overview = overviewSection(analysis, request);
  return baseReport(
    request.product,
    `${namePrefix(request)}Gemstone Recommendations`,
    chartSummary(overview, "Gemstones are selected from the Lagna lord, a functional benefic, and the 9th lord."),
    [
      overview,
      gemstonesSection(analysis),
      paragraphsSection("gemstone_notes", "How These Stones Are Chosen", [
        {
          body: `The life stone follows the Lagna lord (${analysis.lagnaLord}), the lucky stone follows a functional benefic for ${analysis.lagnaRashi} rising, and the fortune stone follows the lord of the 9th house (${lordOfHouse(analysis, 9)}).`,
        },
      ]),
    ],
    buildGuidance(analysis),
    buildCautions(chart, analysis),
  );
}

function babyNameReport(context: ReportContext, analysis: ChartAnalysis): InsightReport {
  const { request, payload } = context;
  const { chart } = request;
  if (!chart) throw new InterpretError("MISSING_CHART", "baby_name requires a natal chart");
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
    { label: "Nakshatra", value: `${syllable.nakshatra} (${nak.lord} ruled, deity ${nak.deity})` },
    { label: "Pada", value: String(syllable.pada) },
    { label: "Recommended syllable", value: syllable.syllable },
    { label: "All pada syllables", value: syllable.all_pada_syllables.join(", ") },
    {
      label: "Given name check",
      value: giveName ? `${giveName} — ${matchLabel}` : "No name supplied",
    },
    { label: "Chandra Nakshatra", value: `${moon.nakshatra} pada ${moon.pada} — ${nak.traits}` },
  ];
  const sections: InsightSection[] = [
    overview,
    paragraphsSection("naming", "Nakshatra Naming Guidance", [
      {
        body: `Chandra occupies ${moon.nakshatra} in pada ${moon.pada}, so the traditional name syllable for this birth is "${syllable.syllable}". Names beginning with this syllable are traditionally chosen to harmonise with the Moon's nakshatra pada.`,
      },
      {
        body: `The full set of syllables for ${moon.nakshatra} across its four padas is ${syllable.all_pada_syllables.join(", ")}; the calculated pada for this chart is ${syllable.pada}. ${nak.traits.charAt(0).toUpperCase()}${nak.traits.slice(1)}.`,
      },
    ]),
    factsSection("nama_akshara", "Nama Akshara Facts", facts),
  ];
  return baseReport(
    request.product,
    `${namePrefix(request)}Baby Name Reading`,
    `The Moon's nakshatra pada gives the traditional naming syllable ${syllable.syllable}.`,
    sections,
    buildGuidance(analysis, [
      `Choose a name that begins with "${syllable.syllable}" or a closely related soft sound if the family naming tradition allows it.`,
    ]),
    buildCautions(chart, analysis),
  );
}

function doshaProductReport(context: ReportContext, product: "mangal_dosha" | "kaal_sarp" | "sade_sati"): InsightReport {
  const { request } = context;
  const chart = requireChart(request);
  const evaluationUtc = request.evaluation_utc ?? chart.dashas.evaluation_at;
  const analysis = analyzeChart(chart);
  const allDoshas = doshaItems(chart, evaluationUtc);
  const key = product;
  const selected = allDoshas.filter((item) => item.key === key);
  const overview = overviewSection(analysis, request);
  const titleMap = {
    mangal_dosha: "Mangal Dosha Analysis",
    kaal_sarp: "Kaal Sarp Dosha Analysis",
    sade_sati: "Sade Sati Analysis",
  } as const;
  const sections: InsightSection[] = [
    overview,
    { id: "doshas", kind: "doshas", title: "Dosha Analysis", items: selected },
  ];
  if (product === "sade_sati") {
    const sade = calculateSadeSati(chart, evaluationUtc);
    const facts: InsightFact[] = [
      { label: "Evaluation date", value: formatDateHuman(sade.evaluation_at) },
      { label: "Chandra rashi", value: sade.moon_rashi },
      { label: "Shani transit rashi", value: sade.saturn_rashi },
      { label: "House from Chandra", value: ordinal(sade.house_from_moon) },
      { label: "Status", value: sade.active ? `Active — ${sade.phase} phase` : sade.small_panoti ? "Small panoti" : "Not active" },
    ];
    for (const period of sade.periods.slice(0, 8)) {
      facts.push({
        label: `${period.kind === "sade_sati" ? "Sade Sati" : "Small panoti"} · ${period.phase}`,
        value: `${formatDateHuman(period.start)} to ${formatDateHuman(period.end)} · Shani in ${period.saturn_rashi} · ${ordinal(period.house_from_moon)} from Chandra${period.current ? " · current" : ""}`,
      });
    }
    sections.push(factsSection("sade_sati_windows", "Calculated Sade Sati Windows", facts));
  }
  return baseReport(
    request.product,
    `${namePrefix(request)}${titleMap[product]}`,
    selected[0]?.reading ?? "",
    sections,
    buildGuidance(analysis),
    buildCautions(chart, analysis, selected),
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
      `The calculated Ashtakoot matching score is ${matching.total} out of ${matching.max}, placing this pair in the ${bandLabel.toLowerCase()} band.`,
      `The native charts rise in ${analysis.lagnaRashi} and ${partnerAnalysis.lagnaRashi}, with Chandra in ${grahaInHouse(analysis, "Chandra").rashi} and ${grahaInHouse(partnerAnalysis, "Chandra").rashi} respectively.`,
      matching.mangal.compatible
        ? "Mangal Dosha compatibility between the two charts is marked compatible in the calculation."
        : "Mangal Dosha compatibility between the two charts is not marked compatible; traditional readings give this more weight when both charts show strong Mangal afflictions.",
    ],
  };
  const kootaFacts: InsightFact[] = matching.kootas.map((koota) => ({
    label: koota.name,
    value: `${koota.score} / ${koota.max} — ${koota.detail}`,
  }));
  const sections: InsightSection[] = [
    overview,
    factsSection("ashtakoot", "Ashtakoot Breakdown", kootaFacts),
    {
      id: "doshas",
      kind: "doshas",
      title: "Mangal Dosha Comparison",
      items: [
        {
          key: "mangal_dosha",
          name: "Native Mangal Dosha",
          status: nativeMangal ? doshaStatusLabel(nativeMangal.status) : matching.mangal.native,
          reading: nativeMangal ? mangalDoshaReading(nativeMangal) : "Mangal Dosha was not calculated separately for the native.",
        },
        {
          key: "mangal_dosha",
          name: "Partner Mangal Dosha",
          status: partnerMangal ? doshaStatusLabel(partnerMangal.status) : matching.mangal.partner,
          reading: partnerMangal ? mangalDoshaReading(partnerMangal) : "Mangal Dosha was not calculated separately for the partner.",
        },
      ],
    },
  ];
  return baseReport(
    request.product,
    "Marriage Compatibility Reading",
    `The calculated Ashtakoot score is ${matching.total} out of ${matching.max} (${bandLabel.toLowerCase()} band), with Mangal compatibility marked ${matching.mangal.compatible ? "compatible" : "not compatible"}.`,
    sections,
    buildGuidance(null, [
      "Use the koota breakdown to understand areas of natural ease and areas that need conscious effort in the relationship.",
      matching.band === "poor" || matching.band === "average"
        ? "A modest score is traditionally treated as a prompt for patient understanding, not as a verdict on the relationship."
        : "A strong score still benefits from the practical effort and communication of both partners.",
    ]),
    buildCautions(chart, analysis, [], [
      "The Ashtakoot score is a traditional compatibility measure and does not capture the full reality of two people's relationship.",
    ]),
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
    factsSection("varshphal_facts", "Annual Chart Facts", [
      { label: "Year", value: String(annual.year) },
      { label: "Solar return", value: formatDateHuman(annual.solar_return_utc) },
      { label: "Muntha rashi", value: `${annual.muntha_rashi} (${rashiProfile(annual.muntha_rashi).english})` },
      { label: "Muntha house", value: `${ordinal(annual.muntha_house)} — ${munthaHouse.english}` },
      { label: "Annual Lagna", value: annualLagna ? `${annualLagna} (${rashiProfile(annualLagna).english})` : "Not available" },
    ]),
    paragraphsSection("muntha", "Muntha & Annual Focus", [
      {
        body: `The Muntha falls in ${annual.muntha_rashi} (${rashiProfile(annual.muntha_rashi).english}) in the ${ordinal(annual.muntha_house)} house of the birth chart. Traditionally the Muntha highlights ${munthaHouse.focus} as the year's main theme.`,
      },
      {
        body: `${annual.muntha_rashi} brings ${withArticle(`${rashiProfile(annual.muntha_rashi).expression} tone`)} to the year, suggesting that ${joinList(rashiProfile(annual.muntha_rashi).keywords)} shape how opportunities and responsibilities are met.`,
      },
    ]),
    dashasSection(analysis, false),
  ];
  return baseReport(
    request.product,
    `${namePrefix(request)}Varshphal ${annual.year}`,
    `The annual chart for ${annual.year} has its Muntha in ${annual.muntha_rashi} in the ${ordinal(annual.muntha_house)} house.`,
    sections,
    buildGuidance(analysis, [
      `Give deliberate attention to ${munthaHouse.focus} during ${annual.year}.`,
    ]),
    buildCautions(requireChart(request), analysis),
  );
}

type AskTopic = {
  label: string;
  pattern: RegExp;
  houses: number[];
  planets: Graha[];
};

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
    { heading: "Question", body: question },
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
  return baseReport(
    request.product,
    `${namePrefix(request)}Question Reading`,
    `The question is read through the chart's ${joinList(selectedTopic.houses.map((house) => ordinal(house)))} houses and the current dasha.`,
    sections,
    buildGuidance(analysis),
    buildCautions(chart, analysis),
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
  const overviewParagraphs = [
    `For ${day.civil_date} in ${day.timezone}, the Vara is ${day.vara} (${vara?.planet ?? "day lord"}), traditionally linked with ${vara?.theme ?? "the day's planetary quality"}. Sunrise is ${formatTimeInZone(day.sunrise_utc, day.timezone)} and sunset is ${formatTimeInZone(day.sunset_utc, day.timezone)} local time.`,
    `The tithi is ${pakshaLabel(panchanga.tithi.paksha)} ${panchanga.tithi.name}, a day linked with ${tithiTheme(panchanga.tithi.number)}, and the nakshatra is ${panchanga.nakshatra.nakshatra} pada ${panchanga.nakshatra.pada} (${nak.traits}).`,
  ];
  const overview: InsightSection = {
    id: "overview",
    kind: "overview",
    title: "Overview",
    paragraphs: overviewParagraphs,
  };
  const windowFacts: InsightFact[] = day.windows.map((window) => ({
    label: window.name === "rahu_kaal" ? "Rahu Kaal" : window.name === "yamaganda" ? "Yamaganda" : "Gulika",
    value: `${formatTimeInZone(window.start_utc, day.timezone)} – ${formatTimeInZone(window.end_utc, day.timezone)} local time`,
  }));
  const panchangaFactItems: InsightFact[] = [
    {
      label: "Tithi",
      value: `${pakshaLabel(panchanga.tithi.paksha)} ${panchanga.tithi.name} — ${tithiTheme(panchanga.tithi.number)}; ends ${formatTimeInZone(panchanga.tithi.ends_at_utc, day.timezone)} local`,
    },
    {
      label: "Nakshatra",
      value: `${panchanga.nakshatra.nakshatra} pada ${panchanga.nakshatra.pada} — ${nak.traits}; ends ${formatTimeInZone(panchanga.nakshatra.ends_at_utc, day.timezone)} local`,
    },
    {
      label: "Yoga",
      value: `${panchanga.yoga.name} — ${panchangaYogaMeaning(panchanga.yoga.name)}; ends ${formatTimeInZone(panchanga.yoga.ends_at_utc, day.timezone)} local`,
    },
    {
      label: "Karana",
      value: `${panchanga.karana.name} — ${karanaMeaning(panchanga.karana.name)}; ends ${formatTimeInZone(panchanga.karana.ends_at_utc, day.timezone)} local`,
    },
  ];
  const sections: InsightSection[] = [
    overview,
    factsSection("day_windows", product === "rahukaal" ? "Rahu Kaal, Yamaganda & Gulika" : "Day Windows", windowFacts),
    factsSection("daily_panchanga", "Daily Panchanga", panchangaFactItems),
  ];
  const title =
    product === "rahukaal"
      ? `Rahu Kaal & Day Windows — ${day.civil_date}`
      : `Panchanga — ${day.civil_date}`;
  const caution =
    product === "rahukaal"
      ? "Rahu Kaal, Yamaganda, and Gulika windows are traditional time slots; the calculation uses the supplied date, timezone, and coordinates."
      : "Daily Panchanga values are calculated for the supplied date, timezone, and coordinates; end times can shift slightly with location.";
  return baseReport(
    product,
    title,
    overviewParagraphs[0] ?? "",
    sections,
    [
      product === "rahukaal"
        ? "Traditionally, important beginnings and travel are avoided inside Rahu Kaal, with the day's other windows weighed alongside the Panchanga."
        : "Use the tithi, nakshatra, yoga, and karana as traditional day-quality cues alongside the actual task at hand.",
    ],
    [caution],
  );
}

export function buildStructuredReport(request: ProductRequest, payload: ProductPayload): InsightReport {
  const context: ReportContext = { request, payload };
  const product = request.product;

  if (product === "rahukaal" || product === "panchanga_day") {
    return dayReport(context, product);
  }
  if (product === "matching") {
    return matchingReport(context);
  }

  const chart = requireChart(request);
  const analysis = analyzeChart(chart);

  switch (product) {
    case "kundli":
      return kundliReport(context, analysis, "kundli");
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
    case "horoscope":
      return horoscopeReport(context, analysis);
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

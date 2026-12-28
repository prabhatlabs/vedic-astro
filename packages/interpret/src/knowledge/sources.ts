import type { ChartResult, InsightSource, ProductId } from "@vedic-astro/shared";

const CLASSICAL_BASE: InsightSource = {
  label: "Classical Parashari tradition",
  detail:
    "Interpretive themes follow the widely transmitted Parashari Jyotish tradition (the tradition attributed to Maharishi Parashara and later commentators). This report does not claim a single verse-by-verse translation, and where commentators differ, the wording says that traditions vary.",
  kind: "classical",
};

const MODERN_BASE: InsightSource = {
  label: "Plain-language wording for this report",
  detail:
    "The simple English explanations and summaries are modern wording written for this report from traditional themes. They are not a literal translation of any single classical text.",
  kind: "modern",
};

function calculationSource(chart?: ChartResult): InsightSource {
  const config = chart?.configuration;
  const ayanamsa = config?.ayanamsa ?? "the ayanamsa recorded in the chart";
  const houseMethod = config?.house_method ?? "the house method recorded in the chart";
  const nodeMode = config?.node_mode ?? "the node mode recorded in the chart";
  return {
    label: "Calculated chart positions",
    detail: `Planet and timing calculations use the Swiss Ephemeris with ${ayanamsa} ayanamsa, ${nodeMode} lunar nodes, and ${houseMethod} houses, exactly as recorded in this chart. Positions are calculated, not estimated by hand.`,
    kind: "calculation",
  };
}

const GEMSTONE_SOURCE: InsightSource = {
  label: "Gemstone traditions vary",
  detail:
    "Gemstone lists follow commonly transmitted Jyotish conventions (for example Hessonite for Rahu and Cat's Eye for Ketu). Sources differ on some stones — some give lapis lazuli to the nodes or emerald to Ketu — and Blue Sapphire for Saturn is traditionally treated cautiously, often with a trial period or gentler substitute. Metal, finger, and timing customs also vary.",
  kind: "classical",
};

const MANGAL_SOURCE: InsightSource = {
  label: "Mars pattern: traditions vary",
  detail:
    "This calculation checks Mars counted from the rising sign, the Moon, and Venus in positions 1, 2, 4, 7, 8, and 12. Other traditions count only five of those positions, or only from the rising sign, and list different cancellations, so different calculators can disagree.",
  kind: "classical",
};

const MATCHING_SOURCE: InsightSource = {
  label: "Compatibility scoring tradition",
  detail:
    "The compatibility score follows the traditional eight-part (Ashtakoot) comparison of the two Moon charts, scored out of 36. It is a traditional compatibility measure and does not capture the full reality of a relationship.",
  kind: "classical",
};

const PANCHANGA_SOURCE: InsightSource = {
  label: "Birth-day and daily calculations",
  detail:
    "Lunar day, weekday, birth star, day pattern, and half-day period are calculated from the Sun-Moon angle and sunrise for the supplied date, place, and timezone. Traditional day-pattern and half-day tables are the standard 27 nitya yogas and 11 karanas.",
  kind: "calculation",
};

export function sourcesForProduct(product: ProductId, chart?: ChartResult): InsightSource[] {
  const sources: InsightSource[] = [CLASSICAL_BASE, calculationSource(chart), MODERN_BASE];

  if (product === "gemstones" || product === "kundli" || product === "life_report" || product === "brihat_kundli") {
    sources.push(GEMSTONE_SOURCE);
  }
  if (product === "mangal_dosha" || product === "matching" || product === "love" || product === "kundli" || product === "life_report" || product === "brihat_kundli") {
    sources.push(MANGAL_SOURCE);
  }
  if (product === "matching") sources.push(MATCHING_SOURCE);
  if (product === "rahukaal" || product === "panchanga_day" || product === "kundli" || product === "life_report" || product === "brihat_kundli") {
    sources.push(PANCHANGA_SOURCE);
  }

  const seen = new Set<string>();
  return sources.filter((source) => {
    if (seen.has(source.label)) return false;
    seen.add(source.label);
    return true;
  });
}

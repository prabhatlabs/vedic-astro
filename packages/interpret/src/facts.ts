import {
  babyNameSyllable,
  calculateDayWindows,
  calculateKaalSarp,
  calculateMangalDosha,
  calculateMatching,
  calculatePeriodTransits,
  calculateSadeSati,
  calculateVarshphal,
  matchNamaAkshara,
} from "@vedic-astro/engine/worker";
import type { ChartResult, HoroscopePeriod, MatchingGender, ProductId } from "@vedic-astro/shared";
import { InterpretError } from "./errors.ts";
import { buildInterpretPayload, serializeInterpretPayload, type InterpretPayload } from "./payload.ts";
import { PAYLOAD_VERSION } from "./versions.ts";

export type ProductRequest = {
  product: ProductId;
  chart?: ChartResult;
  partner?: ChartResult;
  question?: string;
  year?: number;
  period?: HoroscopePeriod;
  exam_at?: string;
  evaluation_utc?: string;
  date?: string;
  timezone?: string;
  latitude?: number;
  longitude?: number;
  gender?: MatchingGender;
  partner_gender?: MatchingGender;
  name?: string;
};

export type ProductPayload = {
  payload_version: typeof PAYLOAD_VERSION;
  product: ProductId;
  natal?: InterpretPayload;
  partner?: InterpretPayload;
  facts: Record<string, unknown>;
};

const CLASSICAL = ["Surya", "Chandra", "Mangala", "Budha", "Guru", "Shukra", "Shani"] as const;

function requireChart(request: ProductRequest): ChartResult {
  if (!request.chart) {
    throw new InterpretError("MISSING_CHART", `${request.product} requires a natal chart`);
  }
  return request.chart;
}

function evaluationUtc(request: ProductRequest, chart?: ChartResult): string {
  return request.evaluation_utc ?? chart?.dashas.evaluation_at ?? new Date().toISOString();
}

function houseSlice(chart: ChartResult, house: number) {
  const analysis = chart.house_analysis.houses.find((entry) => entry.house === house) ?? null;
  const occupants = (chart.charts.D1?.placements ?? [])
    .filter((placement) => placement.house === house)
    .map((placement) => placement.graha);
  return { house, analysis, occupants };
}

function grahaSlice(chart: ChartResult, name: ChartResult["grahas"][number]["graha"]) {
  const graha = chart.grahas.find((item) => item.graha === name);
  if (!graha) return null;
  const d1 = chart.charts.D1?.placements.find((placement) => placement.graha === name);
  return {
    graha: graha.graha,
    rashi: graha.rashi,
    house: d1?.house ?? null,
    nakshatra: graha.nakshatra,
    pada: graha.pada,
    retrograde: graha.retrograde,
  };
}

function functionalRoles(chart: ChartResult) {
  return CLASSICAL.map((graha) => {
    const houses = chart.house_analysis.graha_lordships.find((entry) => entry.graha === graha)?.houses ?? [];
    const ownsKendra = houses.some((house) => house === 1 || house === 4 || house === 7 || house === 10);
    const ownsTrikona = houses.some((house) => house === 1 || house === 5 || house === 9);
    const ownsDusthana = houses.some((house) => house === 6 || house === 8 || house === 12);
    let role: "yogakaraka" | "benefic" | "malefic" | "neutral" = "neutral";
    if (ownsKendra && ownsTrikona && graha !== "Surya" && graha !== "Chandra") role = "yogakaraka";
    else if (ownsTrikona) role = "benefic";
    else if (ownsDusthana) role = "malefic";
    return { graha, houses, role };
  });
}

function dashaSlice(chart: ChartResult) {
  const natal = buildInterpretPayload(chart);
  const currentIndex = natal.dashas.mahadasha_timeline.findIndex((period) => period.current);
  return {
    evaluation_at: natal.dashas.evaluation_at,
    focus: natal.dashas.focus,
    current_mahadasha_antardashas: natal.dashas.current_mahadasha_antardashas,
    upcoming_mahadashas: natal.dashas.mahadasha_timeline.slice(Math.max(currentIndex, 0), currentIndex + 3),
  };
}

export function buildProductPayload(request: ProductRequest): ProductPayload {
  const facts: Record<string, unknown> = {};
  const payload: ProductPayload = {
    payload_version: PAYLOAD_VERSION,
    product: request.product,
    facts,
  };

  if (request.chart) {
    payload.natal = buildInterpretPayload(request.chart);
  }
  if (request.partner) {
    payload.partner = buildInterpretPayload(request.partner);
  }

  switch (request.product) {
    case "matching": {
      const chart = requireChart(request);
      if (!request.partner) throw new InterpretError("MISSING_PARTNER", "matching requires --partner");
      facts.matching = calculateMatching(chart, request.partner, {
        ...(request.gender ? { native: request.gender } : {}),
        ...(request.partner_gender ? { partner: request.partner_gender } : {}),
      });
      facts.native_mangal = calculateMangalDosha(chart);
      facts.partner_mangal = calculateMangalDosha(request.partner);
      facts.genders = {
        native: request.gender ?? null,
        partner: request.partner_gender ?? null,
        varna_convention:
          request.gender && request.partner_gender
            ? "boy_varna_compared_with_girl"
            : "native_treated_as_groom_when_gender_omitted",
      };
      break;
    }
    case "ask_question": {
      if (!request.question?.trim()) {
        throw new InterpretError("MISSING_QUESTION", "ask_question requires --question");
      }
      const chart = requireChart(request);
      facts.question = request.question.trim();
      facts.dasha = dashaSlice(chart);
      facts.mangal_dosha = calculateMangalDosha(chart);
      facts.kaal_sarp = calculateKaalSarp(chart);
      break;
    }
    case "career": {
      const chart = requireChart(request);
      facts.tenth_house = houseSlice(chart, 10);
      facts.d10_lagna = chart.charts.D10?.ascendant.rashi ?? null;
      facts.dasha = dashaSlice(chart);
      facts.mangal_dosha = calculateMangalDosha(chart);
      break;
    }
    case "love": {
      const chart = requireChart(request);
      facts.seventh_house = houseSlice(chart, 7);
      facts.d9_lagna = chart.charts.D9?.ascendant.rashi ?? null;
      facts.shukra = grahaSlice(chart, "Shukra");
      facts.mangal_dosha = calculateMangalDosha(chart);
      facts.dasha = dashaSlice(chart);
      break;
    }
    case "business": {
      const chart = requireChart(request);
      facts.second_house = houseSlice(chart, 2);
      facts.seventh_house = houseSlice(chart, 7);
      facts.tenth_house = houseSlice(chart, 10);
      facts.eleventh_house = houseSlice(chart, 11);
      facts.d10_lagna = chart.charts.D10?.ascendant.rashi ?? null;
      facts.dasha = dashaSlice(chart);
      break;
    }
    case "exam": {
      const chart = requireChart(request);
      facts.fourth_house = houseSlice(chart, 4);
      facts.fifth_house = houseSlice(chart, 5);
      facts.budha = grahaSlice(chart, "Budha");
      facts.guru = grahaSlice(chart, "Guru");
      facts.dasha = dashaSlice(chart);
      facts.exam_at = request.exam_at ?? null;
      if (request.exam_at) {
        facts.exam_transits = calculatePeriodTransits(chart, "daily", request.exam_at);
      }
      break;
    }
    case "dasha_phal": {
      const chart = requireChart(request);
      facts.dasha = dashaSlice(chart);
      break;
    }
    case "mangal_dosha":
      facts.mangal_dosha = calculateMangalDosha(requireChart(request));
      break;
    case "kaal_sarp":
      facts.kaal_sarp = calculateKaalSarp(requireChart(request));
      break;
    case "sade_sati": {
      const chart = requireChart(request);
      facts.sade_sati = calculateSadeSati(chart, evaluationUtc(request, chart));
      break;
    }
    case "varshphal": {
      const chart = requireChart(request);
      const year = request.year ?? new Date().getUTCFullYear();
      const annual = calculateVarshphal(chart, year);
      facts.varshphal = {
        year: annual.year,
        solar_return_utc: annual.solar_return_utc,
        muntha_rashi: annual.muntha_rashi,
        muntha_house: annual.muntha_house,
        annual: buildInterpretPayload(annual.chart),
      };
      break;
    }
    case "baby_name": {
      const chart = requireChart(request);
      const moon = chart.grahas.find((graha) => graha.graha === "Chandra");
      if (!moon) throw new InterpretError("INVALID_CHART", "Chart is missing Chandra");
      facts.baby_name = babyNameSyllable(moon.nakshatra, moon.pada);
      break;
    }
    case "gemstones": {
      const chart = requireChart(request);
      facts.lagna = {
        rashi: chart.lagna.rashi,
        lord: chart.house_analysis.houses.find((house) => house.house === 1)?.rashi_lord ?? null,
      };
      facts.functional_roles = functionalRoles(chart);
      facts.strengths = chart.strengths.shadbala.grahas.map((graha) => ({
        graha: graha.graha,
        total: graha.total,
        required: graha.required,
      }));
      break;
    }
    case "ascendant": {
      const chart = requireChart(request);
      facts.lagna = {
        rashi: chart.lagna.rashi,
        degree_in_rashi: chart.lagna.degree_in_rashi,
        nakshatra: chart.lagna.nakshatra,
        pada: chart.lagna.pada,
        nakshatra_lord: chart.lagna.nakshatra_lord,
        lord: chart.house_analysis.houses.find((house) => house.house === 1)?.rashi_lord ?? null,
      };
      break;
    }
    case "gochar":
    case "horoscope": {
      const chart = requireChart(request);
      const period = request.period ?? "daily";
      const moon = chart.grahas.find((graha) => graha.graha === "Chandra");
      if (!moon) throw new InterpretError("INVALID_CHART", "Chart is missing Chandra");
      facts.lagna = {
        rashi: chart.lagna.rashi,
        nakshatra: chart.lagna.nakshatra,
        pada: chart.lagna.pada,
      };
      facts.moon = {
        rashi: moon.rashi,
        nakshatra: moon.nakshatra,
        pada: moon.pada,
        house: chart.charts.D1?.placements.find((placement) => placement.graha === "Chandra")?.house ?? null,
      };
      facts.period_transits = calculatePeriodTransits(
        chart,
        period,
        evaluationUtc(request, chart),
        request.year,
      );
      facts.dasha = dashaSlice(chart);
      break;
    }
    case "rahukaal":
    case "panchanga_day": {
      if (!request.date || !request.timezone || request.latitude === undefined || request.longitude === undefined) {
        throw new InterpretError("MISSING_PLACE", `${request.product} requires --date --timezone --lat --lon`);
      }
      facts.day = calculateDayWindows({
        date: request.date,
        timezone: request.timezone,
        latitude: request.latitude,
        longitude: request.longitude,
      });
      break;
    }
    default: {
      const chart = requireChart(request);
      facts.mangal_dosha = calculateMangalDosha(chart);
      facts.kaal_sarp = calculateKaalSarp(chart);
      facts.sade_sati = calculateSadeSati(chart, evaluationUtc(request, chart));
      facts.dasha = dashaSlice(chart);
      const moon = chart.grahas.find((graha) => graha.graha === "Chandra");
      if (!moon) throw new InterpretError("INVALID_CHART", "Chart is missing Chandra");
      const nama = babyNameSyllable(moon.nakshatra, moon.pada);
      const givenName = request.name?.trim() || null;
      facts.native = {
        name: givenName,
        gender: request.gender ?? null,
      };
      facts.nama_akshara = {
        nakshatra: nama.nakshatra,
        pada: nama.pada,
        syllable: nama.syllable,
        given_name: givenName,
        match: givenName ? matchNamaAkshara(givenName, nama.syllable) : "not_supplied",
      };
    }
  }

  return payload;
}

export function serializeProductPayload(payload: ProductPayload): string {
  return JSON.stringify(payload);
}

export function natalPayloadJson(chart: ChartResult): string {
  return serializeInterpretPayload(buildInterpretPayload(chart));
}

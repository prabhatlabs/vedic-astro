import { ENGINE_VERSION } from "../constants.ts";
import {
  ayanamsaValue,
  calculateSripatiCusps,
  ephemerisProvenance,
  julianDayFromUtc,
  libraryVersion,
} from "../astronomy/ephemeris.ts";
import { assertSupportedUtc, resolveConfig, validateBirthInput, validateEvaluation } from "../birth/validate.ts";
import { analyzeHouses } from "../jyotisha/lords.ts";
import { calculateDrishti } from "../jyotisha/drishti.ts";
import { planetaryConditions } from "../jyotisha/dignity.ts";
import { calculateVimshottari } from "../jyotisha/dasha.ts";
import { calculateDailyPanchanga, calculatePanchanga } from "../jyotisha/panchanga.ts";
import { calculateGrahas, calculateLagna } from "../jyotisha/positions.ts";
import { calculateTransits } from "../jyotisha/transits.ts";
import { buildAllVargas } from "../jyotisha/varga.ts";
import {
  analyzeSripatiHouses,
  buildBhavaChalit,
  wholeSignMadhyas,
} from "../jyotisha/bhava.ts";
import { calculateShadbala } from "../jyotisha/shadbala.ts";
import { calculateBhavaBala } from "../jyotisha/bhava-bala.ts";
import { calculateYogas } from "../jyotisha/yogas.ts";
import { calculateUncertainty } from "../jyotisha/uncertainty.ts";
import type { CalculationRequest, ChartResult, GrahaPosition } from "@vedic-astro/shared";

function requireGraha(grahas: GrahaPosition[], name: GrahaPosition["graha"]): GrahaPosition {
  const found = grahas.find((graha) => graha.graha === name);
  if (!found) {
    throw new Error(`Missing graha ${name}`);
  }
  return found;
}

export function calculateChart(request: CalculationRequest): ChartResult {
  const config = resolveConfig(request.configuration);
  const { resolved, time_quality } = validateBirthInput(request.birth);
  assertSupportedUtc(resolved.utc_datetime);

  const calculatedAt = Temporal.Now.instant().toString();
  const time = julianDayFromUtc(resolved.utc_datetime);
  const grahas = calculateGrahas(time.jd_ut, config);
  const lagna = calculateLagna(time.jd_ut, request.birth.latitude, request.birth.longitude, config);
  const moon = requireGraha(grahas, "Chandra");
  const sun = requireGraha(grahas, "Surya");

  const evaluation = request.evaluation ? validateEvaluation(request.evaluation) : undefined;
  if (evaluation) {
    assertSupportedUtc(evaluation.utc_datetime);
  }
  const evaluationUtc = evaluation?.utc_datetime ?? calculatedAt;

  const warnings: string[] = [];
  if (time_quality === "unknown" || time_quality === "estimated") {
    warnings.push("Birth time is uncertain; Lagna and varga placements may change.");
  }

  const sripatiCusps = calculateSripatiCusps(
    time.jd_ut,
    request.birth.latitude,
    request.birth.longitude,
    config.ayanamsa,
  );
  const bhavaChalit = buildBhavaChalit(sripatiCusps, grahas);
  const wholeSignAnalysis = analyzeHouses(grahas, lagna);
  const houseAnalysis =
    config.house_method === "sripati"
      ? { method: "sripati" as const, ...analyzeSripatiHouses(grahas, bhavaChalit) }
      : { method: "whole_sign" as const, ...wholeSignAnalysis };

  const madhyas =
    config.house_method === "sripati"
      ? bhavaChalit.cusps.map((entry) => entry.madhya)
      : wholeSignMadhyas(lagna);

  const provenance = ephemerisProvenance();
  const conditions = planetaryConditions(grahas);
  const shadbala = calculateShadbala({
    grahas,
    lagna,
    madhyas,
    config,
    jdUt: time.jd_ut,
    jdTt: time.jd_tt,
    birthUtc: resolved.utc_datetime,
    timezone: resolved.timezone,
    latitude: request.birth.latitude,
    longitude: request.birth.longitude,
    civilDate: request.birth.date_of_birth,
  });

  const result: ChartResult = {
    calculation_id: crypto.randomUUID(),
    calculated_at: calculatedAt,
    engine_version: ENGINE_VERSION,
    configuration: {
      ...config,
      ayanamsa_value: ayanamsaValue(time.jd_ut, config.ayanamsa),
      position_mode: "geocentric_apparent",
    },
    birth_input: {
      local_datetime: resolved.local_datetime,
      timezone: resolved.timezone,
      utc_datetime: resolved.utc_datetime,
      utc_offset: resolved.utc_offset,
      latitude: request.birth.latitude,
      longitude: request.birth.longitude,
      time_quality,
      disambiguation: resolved.disambiguation,
    },
    time: {
      julian_day_ut: time.jd_ut,
      julian_day_tt: time.jd_tt,
    },
    grahas,
    lagna,
    charts: buildAllVargas(grahas, lagna),
    house_analysis: houseAnalysis,
    bhava_chalit: {
      method: "sripati",
      cusps: bhavaChalit.cusps,
      placements: bhavaChalit.placements,
    },
    aspects: calculateDrishti(grahas),
    planetary_conditions: conditions,
    strengths: {
      shadbala: {
        method: "raman",
        unit: "shashtiamsa",
        grahas: shadbala,
      },
      bhava_bala: {
        method: "raman",
        unit: "shashtiamsa",
        house_method: config.house_method,
        houses: calculateBhavaBala({
          grahas,
          lagna,
          madhyas,
          shadbala,
          houseMethod: config.house_method,
          chalitaPlacements: bhavaChalit.placements,
        }),
      },
    },
    yogas: calculateYogas({
      grahas,
      lagna,
      conditions,
      timeQuality: time_quality,
    }),
    dashas: {
      system: "vimshottari",
      year_convention: "savana_360",
      ...calculateVimshottari(moon, resolved.utc_datetime, evaluationUtc),
    },
    panchanga: calculatePanchanga({
      sun,
      moon,
      birthUtc: resolved.utc_datetime,
      timezone: resolved.timezone,
      latitude: request.birth.latitude,
      longitude: request.birth.longitude,
    }),
    daily_panchanga: calculateDailyPanchanga({
      civilDate: request.birth.date_of_birth,
      timezone: resolved.timezone,
      latitude: request.birth.latitude,
      longitude: request.birth.longitude,
      config,
    }),
    provenance: {
      modules: [
        "birth",
        "ephemeris",
        "rashi",
        "nakshatra",
        "lagna",
        "d1",
        "lords",
        "drishti",
        "varga",
        "dignity",
        "dasha",
        "panchanga",
        "daily_panchanga",
        "sripati",
        "bhava_chalit",
        "shadbala",
        "bhava_bala",
        "yogas",
      ],
      library: provenance.library,
      library_version: libraryVersion(),
      ephemeris: provenance.ephemeris,
      ephemeris_files: provenance.ephemeris_files,
      calculation_timestamp: calculatedAt,
      warnings,
    },
  };

  if (config.uncertainty_minutes !== undefined && config.uncertainty_minutes > 0) {
    const uncertainty = calculateUncertainty({
      minutes: config.uncertainty_minutes,
      birthUtc: resolved.utc_datetime,
      latitude: request.birth.latitude,
      longitude: request.birth.longitude,
      config,
      lagna,
      grahas,
    });
    result.uncertainty = uncertainty;
    result.provenance.modules.push("uncertainty");
    for (const item of uncertainty.unstable) {
      warnings.push(`Birth-time uncertainty: ${item}`);
    }
  }

  if (evaluation) {
    const evalTime = julianDayFromUtc(evaluation.utc_datetime);
    result.transits = {
      evaluation_utc: evaluation.utc_datetime,
      ...calculateTransits(evalTime.jd_ut, config, lagna, moon),
    };
    result.provenance.modules.push("transits");
  }

  return result;
}

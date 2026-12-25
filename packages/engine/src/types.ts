import type { CLASSICAL_GRAHAS, GRAHAS, IMPLEMENTED_VARGAS, NAKSHATRAS, RASHIS } from "./constants.ts";

export type Graha = (typeof GRAHAS)[number];
export type ClassicalGraha = (typeof CLASSICAL_GRAHAS)[number];
export type Rashi = (typeof RASHIS)[number];
export type Nakshatra = (typeof NAKSHATRAS)[number];
export type VargaId = (typeof IMPLEMENTED_VARGAS)[number];

export type Ayanamsa = "lahiri" | "raman" | "krishnamurti" | "yukteshwar" | "true_citra";
export type NodeMode = "mean" | "true";
export type HouseMethod = "whole_sign" | "sripati";
export type TimeQuality = "exact" | "rounded" | "estimated" | "unknown" | "user_provided";
export type Disambiguation = "earlier" | "later";
export type DignityLabel = "uchcha" | "neecha" | "swakshetra" | "moolatrikona";
export type NaisargikaRelation = "friend" | "neutral" | "enemy" | "swa";
export type TatkalikaRelation = "friend" | "enemy" | "swa";
export type PanchadhaRelation = "adhi_mitra" | "mitra" | "sama" | "shatru" | "adhi_shatru" | "swa";
export type YogaStatus = "present" | "absent" | "indeterminate";

export type BirthInput = {
  date_of_birth: string;
  time_of_birth: string;
  timezone: string;
  latitude: number;
  longitude: number;
  time_quality?: TimeQuality;
  disambiguation?: Disambiguation;
};

export type EvaluationInput = {
  date: string;
  time: string;
  timezone: string;
  disambiguation?: Disambiguation;
};

export type CalculationRequest = {
  birth: BirthInput;
  configuration?: Partial<CalculationConfig>;
  evaluation?: EvaluationInput;
};

export type CalculationConfig = {
  ayanamsa: Ayanamsa;
  node_mode: NodeMode;
  house_method: HouseMethod;
  varga_method: "parashari";
  dasha_system: "vimshottari";
  dasha_year_convention: "savana_360";
  uncertainty_minutes?: number;
};

export type DegreeSplit = {
  degree: number;
  minute: number;
  second: number;
};

export type NakshatraPada = {
  nakshatra: Nakshatra;
  nakshatra_index: number;
  pada: number;
  lord: Graha;
};

export type GrahaPosition = {
  graha: Graha;
  longitude: number;
  latitude: number;
  distance_au: number;
  speed_longitude: number;
  retrograde: boolean;
  rashi: Rashi;
  rashi_index: number;
  degree_in_rashi: number;
  degree_split: DegreeSplit;
  nakshatra: Nakshatra;
  pada: number;
  nakshatra_lord: Graha;
};

export type LagnaPosition = {
  longitude: number;
  rashi: Rashi;
  rashi_index: number;
  degree_in_rashi: number;
  degree_split: DegreeSplit;
  nakshatra: Nakshatra;
  pada: number;
  nakshatra_lord: Graha;
};

export type ChartPlacement = {
  graha: Graha;
  rashi: Rashi;
  house: number;
  longitude?: number;
  degree_in_rashi?: number;
  nakshatra?: Nakshatra;
  pada?: number;
  retrograde?: boolean;
};

export type VargaChart = {
  chart: VargaId;
  chart_type: "rashi" | "varga";
  method: "parashari";
  ascendant: {
    rashi: Rashi;
    degree_in_rashi?: number;
  };
  placements: ChartPlacement[];
};

export type HouseAnalysisEntry = {
  house: number;
  rashi: Rashi;
  rashi_lord: ClassicalGraha;
  lord_rashi: Rashi;
  lord_house: number;
};

export type GrahaLordship = {
  graha: ClassicalGraha;
  houses: number[];
};

export type Aspect = {
  source_graha: Graha;
  target_rashi: Rashi;
  aspect_type: "third" | "fourth" | "fifth" | "seventh" | "eighth" | "ninth" | "tenth";
  strength: "full";
  rule_system: "parashari";
  rule_version: "1";
};

export type PlanetaryCondition = {
  graha: Graha;
  dignity: DignityLabel[];
  retrograde: boolean;
  combust: boolean;
  combustion_distance: number | null;
  combustion_orb: number | null;
  deep_exaltation_longitude: number | null;
  naisargika_relation: NaisargikaRelation | null;
  tatkalika_relation: TatkalikaRelation | null;
  panchadha_relation: PanchadhaRelation | null;
  sign_lord: ClassicalGraha;
};

export type DashaPeriod = {
  id: string;
  lord: Graha;
  level: "mahadasha" | "antardasha" | "pratyantardasha";
  start: string;
  end: string;
  duration_days: number;
  parent_id: string | null;
  current: boolean;
  antardashas?: DashaPeriod[];
  pratyantardashas?: DashaPeriod[];
};

export type PanchangaResult = {
  kind: "birth_moment";
  tithi: {
    number: number;
    name: string;
    paksha: "shukla" | "krishna";
  };
  vara: {
    name: string;
    weekday_index: number;
    sunrise_utc: string;
    day_boundary: "local_sunrise";
  };
  nakshatra: NakshatraPada;
  yoga: {
    number: number;
    name: string;
  };
  karana: {
    number: number;
    name: string;
  };
};

export type DailyPanchangaResult = {
  kind: "daily_local";
  civil_date: string;
  sunrise_utc: string;
  sunset_utc: string;
  tithi: PanchangaResult["tithi"] & { ends_at_utc: string };
  nakshatra: NakshatraPada & { ends_at_utc: string };
  yoga: PanchangaResult["yoga"] & { ends_at_utc: string };
  karana: PanchangaResult["karana"] & { ends_at_utc: string };
};

export type TransitGraha = {
  graha: Graha;
  longitude: number;
  rashi: Rashi;
  nakshatra: Nakshatra;
  pada: number;
  house_from_lagna: number;
  house_from_moon: number;
  retrograde: boolean;
};

export type BhavaCusp = {
  house: number;
  cusp: number;
  madhya: number;
  rashi: Rashi;
  rashi_lord: ClassicalGraha;
};

export type BhavaChalitPlacement = {
  graha: Graha;
  house: number;
  longitude: number;
};

export type ShadbalaGraha = {
  graha: ClassicalGraha;
  sthana: {
    ochcha: number;
    saptavargaja: number;
    ojayugma: number;
    kendra: number;
    drekkana: number;
    total: number;
  };
  dig: number;
  kala: {
    nathonnatha: number;
    paksha: number;
    tribhaga: number;
    abda: number;
    masa: number;
    vara: number;
    hora: number;
    ayana: number;
    yuddha: number;
    total: number;
  };
  cheshta: number;
  cheshta_in_total: boolean;
  naisargika: number;
  drik: number;
  total: number;
  total_rupas: number;
  required: number;
  ratio: number;
};

export type BhavaBalaEntry = {
  house: number;
  madhya: number;
  rashi: Rashi;
  lord: ClassicalGraha;
  bhavadhipati: number;
  dig: number;
  drishti: number;
  occupants: Graha[];
  total: number;
  total_rupas: number;
};

export type YogaResult = {
  rule_id: string;
  version: "1";
  name: string;
  source: string;
  status: YogaStatus;
  conditions: string[];
  cancellations: string[];
  evidence: Record<string, string | number | boolean | string[]>;
};

export type UncertaintyResult = {
  minutes: number;
  early_utc: string;
  late_utc: string;
  unstable: string[];
};

export type ChartResult = {
  calculation_id: string;
  calculated_at: string;
  engine_version: string;
  configuration: CalculationConfig & {
    ayanamsa_value: number;
    position_mode: "geocentric_apparent";
  };
  birth_input: {
    local_datetime: string;
    timezone: string;
    utc_datetime: string;
    utc_offset: string;
    latitude: number;
    longitude: number;
    time_quality: TimeQuality;
    disambiguation: Disambiguation | "unique";
  };
  time: {
    julian_day_ut: number;
    julian_day_tt: number;
  };
  grahas: GrahaPosition[];
  lagna: LagnaPosition;
  charts: Record<VargaId, VargaChart>;
  house_analysis: {
    method: HouseMethod;
    houses: HouseAnalysisEntry[];
    graha_lordships: GrahaLordship[];
  };
  bhava_chalit: {
    method: "sripati";
    cusps: BhavaCusp[];
    placements: BhavaChalitPlacement[];
  };
  aspects: Aspect[];
  planetary_conditions: PlanetaryCondition[];
  strengths: {
    shadbala: {
      method: "raman";
      unit: "shashtiamsa";
      grahas: ShadbalaGraha[];
    };
    bhava_bala: {
      method: "raman";
      unit: "shashtiamsa";
      house_method: HouseMethod;
      houses: BhavaBalaEntry[];
    };
  };
  yogas: YogaResult[];
  dashas: {
    system: "vimshottari";
    year_convention: "savana_360";
    moon_nakshatra: Nakshatra;
    moon_nakshatra_lord: Graha;
    balance_at_birth: {
      lord: Graha;
      years: number;
      days: number;
    };
    evaluation_at: string;
    mahadashas: DashaPeriod[];
  };
  panchanga: PanchangaResult;
  daily_panchanga: DailyPanchangaResult;
  transits?: {
    evaluation_utc: string;
    grahas: TransitGraha[];
    aspects: Aspect[];
  };
  uncertainty?: UncertaintyResult;
  provenance: {
    modules: string[];
    library: "sweph" | "swe3wasm";
    library_version: string;
    ephemeris: "swiss_ephemeris_se1" | "swiss_ephemeris_builtin";
    ephemeris_files: string[];
    calculation_timestamp: string;
    warnings: string[];
  };
};

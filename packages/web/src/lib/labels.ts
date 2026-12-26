import type {
  ClassicalGraha,
  DignityLabel,
  Graha,
  Nakshatra,
  NaisargikaRelation,
  Rashi,
  VargaId,
} from "@vedic-astro/shared";

export const GRAHA_LABEL: Record<Graha, string> = {
  Surya: "Surya (Sun)",
  Chandra: "Chandra (Moon)",
  Mangala: "Mangala (Mars)",
  Budha: "Budha (Mercury)",
  Guru: "Guru (Jupiter)",
  Shukra: "Shukra (Venus)",
  Shani: "Shani (Saturn)",
  Rahu: "Rahu",
  Ketu: "Ketu",
};

export const GRAHA_GLYPH: Record<Graha, string> = {
  Surya: "☉",
  Chandra: "☽",
  Mangala: "♂",
  Budha: "☿",
  Guru: "♃",
  Shukra: "♀",
  Shani: "♄",
  Rahu: "☊",
  Ketu: "☋",
};

export const GRAHA_SHORT: Record<Graha, string> = {
  Surya: "Su",
  Chandra: "Ch",
  Mangala: "Ma",
  Budha: "Bu",
  Guru: "Gu",
  Shukra: "Sk",
  Shani: "Sa",
  Rahu: "Ra",
  Ketu: "Ke",
};

export const RASHI_LABEL: Record<Rashi, string> = {
  Mesha: "Mesha (Aries)",
  Vrishabha: "Vrishabha (Taurus)",
  Mithuna: "Mithuna (Gemini)",
  Karka: "Karka (Cancer)",
  Simha: "Simha (Leo)",
  Kanya: "Kanya (Virgo)",
  Tula: "Tula (Libra)",
  Vrishchika: "Vrishchika (Scorpio)",
  Dhanu: "Dhanu (Sagittarius)",
  Makara: "Makara (Capricorn)",
  Kumbha: "Kumbha (Aquarius)",
  Meena: "Meena (Pisces)",
};

export const RASHI_LORDS: Record<Rashi, ClassicalGraha> = {
  Mesha: "Mangala",
  Vrishabha: "Shukra",
  Mithuna: "Budha",
  Karka: "Chandra",
  Simha: "Surya",
  Kanya: "Budha",
  Tula: "Shukra",
  Vrishchika: "Mangala",
  Dhanu: "Guru",
  Makara: "Shani",
  Kumbha: "Shani",
  Meena: "Guru",
};

export const VARGA_LABEL: Record<VargaId, string> = {
  D1: "D1 Lagna",
  D2: "D2 Hora",
  D3: "D3 Drekkana",
  D4: "D4 Chaturthamsa",
  D7: "D7 Saptamsa",
  D9: "D9 Navamsa",
  D10: "D10 Dashamsa",
  D12: "D12 Dwadashamsa",
  D16: "D16 Shodashamsa",
  D20: "D20 Vimshamsa",
  D24: "D24 Chaturvimshamsa",
  D27: "D27 Saptavimshamsa",
  D30: "D30 Trimshamsa",
  D40: "D40 Khavedamsa",
  D45: "D45 Akshavedamsa",
  D60: "D60 Shashtiamsa",
};

export const DIGNITY_LABEL: Record<DignityLabel, string> = {
  uchcha: "Exalted",
  neecha: "Debilitated",
  swakshetra: "Own sign",
  moolatrikona: "Moolatrikona",
};

export const RELATION_LABEL: Record<NaisargikaRelation, string> = {
  friend: "Friendly",
  neutral: "Neutral",
  enemy: "Enemy",
  swa: "Own sign",
};

export function nakshatraLabel(nakshatra: Nakshatra): string {
  return nakshatra;
}

export function rashiNumber(rashiIndex: number): number {
  return rashiIndex + 1;
}

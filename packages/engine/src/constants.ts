export const ENGINE_VERSION = "0.2.0";
export const EPHEMERIS_FILES = ["sepl_18.se1", "semo_18.se1"] as const;
export const SUPPORTED_UTC_START = "1800-01-01T00:00:00Z";
export const SUPPORTED_UTC_END = "2399-12-31T23:59:59Z";
export const SAVANA_DAYS_PER_YEAR = 360;
export const NAKSHATRA_SPAN = 360 / 27;
export const PADA_SPAN = NAKSHATRA_SPAN / 4;

export const GRAHAS = [
  "Surya",
  "Chandra",
  "Mangala",
  "Budha",
  "Guru",
  "Shukra",
  "Shani",
  "Rahu",
  "Ketu",
] as const;

export const CLASSICAL_GRAHAS = [
  "Surya",
  "Chandra",
  "Mangala",
  "Budha",
  "Guru",
  "Shukra",
  "Shani",
] as const;

export const RASHIS = [
  "Mesha",
  "Vrishabha",
  "Mithuna",
  "Karka",
  "Simha",
  "Kanya",
  "Tula",
  "Vrishchika",
  "Dhanu",
  "Makara",
  "Kumbha",
  "Meena",
] as const;

export const NAKSHATRAS = [
  "Ashwini",
  "Bharani",
  "Krittika",
  "Rohini",
  "Mrigashira",
  "Ardra",
  "Punarvasu",
  "Pushya",
  "Ashlesha",
  "Magha",
  "Purva Phalguni",
  "Uttara Phalguni",
  "Hasta",
  "Chitra",
  "Swati",
  "Vishakha",
  "Anuradha",
  "Jyeshtha",
  "Mula",
  "Purva Ashadha",
  "Uttara Ashadha",
  "Shravana",
  "Dhanishta",
  "Shatabhisha",
  "Purva Bhadrapada",
  "Uttara Bhadrapada",
  "Revati",
] as const;

export const VIMSHOTTARI_LORDS = [
  "Ketu",
  "Shukra",
  "Surya",
  "Chandra",
  "Mangala",
  "Rahu",
  "Guru",
  "Shani",
  "Budha",
] as const;

export const VIMSHOTTARI_YEARS = {
  Ketu: 7,
  Shukra: 20,
  Surya: 6,
  Chandra: 10,
  Mangala: 7,
  Rahu: 18,
  Guru: 16,
  Shani: 19,
  Budha: 17,
} as const;

export const RASHI_LORDS = {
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
} as const;

export const EXALTATION_RASHI = {
  Surya: "Mesha",
  Chandra: "Vrishabha",
  Mangala: "Makara",
  Budha: "Kanya",
  Guru: "Karka",
  Shukra: "Meena",
  Shani: "Tula",
} as const;

export const DEBILITATION_RASHI = {
  Surya: "Tula",
  Chandra: "Vrishchika",
  Mangala: "Karka",
  Budha: "Meena",
  Guru: "Makara",
  Shukra: "Kanya",
  Shani: "Mesha",
} as const;

export const TITHI_NAMES = [
  "Pratipada",
  "Dvitiya",
  "Tritiya",
  "Chaturthi",
  "Panchami",
  "Shashthi",
  "Saptami",
  "Ashtami",
  "Navami",
  "Dashami",
  "Ekadashi",
  "Dvadashi",
  "Trayodashi",
  "Chaturdashi",
] as const;

export const NITYA_YOGAS = [
  "Vishkumbha",
  "Priti",
  "Ayushman",
  "Saubhagya",
  "Shobhana",
  "Atiganda",
  "Sukarma",
  "Dhriti",
  "Shula",
  "Ganda",
  "Vriddhi",
  "Dhruva",
  "Vyaghata",
  "Harshana",
  "Vajra",
  "Siddhi",
  "Vyatipata",
  "Variyana",
  "Parigha",
  "Shiva",
  "Siddha",
  "Sadhya",
  "Shubha",
  "Shukla",
  "Brahma",
  "Indra",
  "Vaidhriti",
] as const;

export const MOVABLE_KARANAS = [
  "Bava",
  "Balava",
  "Kaulava",
  "Taitila",
  "Gara",
  "Vanija",
  "Vishti",
] as const;

export const VARA_NAMES = [
  "Ravivara",
  "Somavara",
  "Mangalavara",
  "Budhavara",
  "Guruvara",
  "Shukravara",
  "Shanivara",
] as const;

export const IMPLEMENTED_VARGAS = [
  "D1",
  "D2",
  "D3",
  "D4",
  "D7",
  "D9",
  "D10",
  "D12",
  "D16",
  "D20",
  "D24",
  "D27",
  "D30",
  "D40",
  "D45",
  "D60",
] as const;

export const AYANAMSAS = ["lahiri", "raman", "krishnamurti", "yukteshwar", "true_citra"] as const;
export const HOUSE_METHODS = ["whole_sign", "sripati"] as const;

export const DEEP_EXALTATION_DEGREE = {
  Surya: 10,
  Chandra: 3,
  Mangala: 28,
  Budha: 15,
  Guru: 5,
  Shukra: 27,
  Shani: 20,
} as const;

export const MOOLATRIKONA = {
  Surya: { rashi: "Simha", start: 0, end: 20 },
  Chandra: { rashi: "Vrishabha", start: 3, end: 30 },
  Mangala: { rashi: "Mesha", start: 0, end: 12 },
  Budha: { rashi: "Kanya", start: 15, end: 20 },
  Guru: { rashi: "Dhanu", start: 0, end: 10 },
  Shukra: { rashi: "Tula", start: 0, end: 15 },
  Shani: { rashi: "Kumbha", start: 0, end: 20 },
} as const;

export const NODE_EXALTATION_RASHI = {
  Rahu: "Vrishabha",
  Ketu: "Vrishchika",
} as const;

export const NODE_DEBILITATION_RASHI = {
  Rahu: "Vrishchika",
  Ketu: "Vrishabha",
} as const;

export const NAISARGIKA_FRIENDS = {
  Surya: ["Chandra", "Mangala", "Guru"],
  Chandra: ["Surya", "Budha"],
  Mangala: ["Surya", "Chandra", "Guru"],
  Budha: ["Surya", "Shukra"],
  Guru: ["Surya", "Chandra", "Mangala"],
  Shukra: ["Budha", "Shani"],
  Shani: ["Budha", "Shukra"],
} as const;

export const NAISARGIKA_ENEMIES = {
  Surya: ["Shukra", "Shani"],
  Chandra: [],
  Mangala: ["Budha"],
  Budha: ["Chandra"],
  Guru: ["Budha", "Shukra"],
  Shukra: ["Surya", "Chandra"],
  Shani: ["Surya", "Chandra", "Mangala"],
} as const;

export const COMBUSTION_ORBS = {
  Chandra: { direct: 12, retrograde: 12 },
  Mangala: { direct: 17, retrograde: 17 },
  Budha: { direct: 14, retrograde: 12 },
  Guru: { direct: 11, retrograde: 11 },
  Shukra: { direct: 10, retrograde: 8 },
  Shani: { direct: 15, retrograde: 15 },
} as const;

export const NAISARGIKA_BALA = {
  Surya: 60,
  Chandra: 360 / 7,
  Shukra: 300 / 7,
  Guru: 240 / 7,
  Budha: 180 / 7,
  Mangala: 120 / 7,
  Shani: 60 / 7,
} as const;

export const SHADBALA_REQUIRED = {
  Surya: 300,
  Chandra: 360,
  Mangala: 300,
  Budha: 420,
  Guru: 390,
  Shukra: 330,
  Shani: 300,
} as const;

export const HORA_ORDER = ["Surya", "Shukra", "Budha", "Chandra", "Shani", "Guru", "Mangala"] as const;

export const SAPTAVARGA = ["D1", "D2", "D3", "D7", "D9", "D12", "D30"] as const;

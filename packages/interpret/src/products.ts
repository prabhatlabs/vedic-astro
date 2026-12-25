export const PRODUCTS = [
  "kundli",
  "life_report",
  "brihat_kundli",
  "matching",
  "ask_question",
  "career",
  "love",
  "exam",
  "dasha_phal",
  "gochar",
  "horoscope",
  "sade_sati",
  "varshphal",
  "mangal_dosha",
  "kaal_sarp",
  "gemstones",
  "baby_name",
  "ascendant",
  "rahukaal",
  "panchanga_day",
] as const;

export type ProductId = (typeof PRODUCTS)[number];
export type HoroscopePeriod = "daily" | "weekly" | "monthly" | "yearly";

export const PRODUCT_ALIASES: Record<string, ProductId> = {
  horoscope_2027: "horoscope",
};

export function resolveProduct(value: string): ProductId {
  const alias = PRODUCT_ALIASES[value];
  if (alias) return alias;
  if ((PRODUCTS as readonly string[]).includes(value)) return value as ProductId;
  throw new Error(`Unknown product ${value}`);
}

export const PRODUCT_FOCUS: Record<ProductId, string> = {
  kundli: "Give a natal kundli reading: temperament, strengths, cautions, and life direction.",
  life_report: "Give a life report covering personality, work, relationships, wealth, health themes, and current dasha.",
  brihat_kundli: "Give a fuller natal reading using D1, D9, D10, yogas, strengths, doshas, and dasha timing.",
  matching: "Interpret the calculated Ashtakoot score and Mangal compatibility. Do not change the numeric score.",
  ask_question: "Answer the user's question from the calculated chart. Stay inside the question.",
  career: "Read career from the 10th house, its lord, D10, dasha lords, and relevant yogas.",
  love: "Read partnership from the 7th house, its lord, D9, Shukra, and dasha timing.",
  exam: "Read education and exam prospects from the 4th and 5th houses, Budha, Guru, and any exam timing facts.",
  dasha_phal: "Interpret the current and upcoming Vimshottari periods. Do not change dasha lords or dates.",
  gochar: "Interpret the supplied transit snapshots against natal Lagna and Chandra.",
  horoscope: "Give a period horoscope from the supplied transit snapshots and natal Moon/Lagna.",
  sade_sati: "Interpret the calculated Sade Sati or small panoti status and periods. Do not invent dates.",
  varshphal: "Interpret the annual chart, Muntha, and the chosen year. Do not recalculate the solar return.",
  mangal_dosha: "Interpret the calculated Mangal Dosha status, references, and cancellations.",
  kaal_sarp: "Interpret the calculated Kaal Sarp status and type. Do not invent a type if status is absent.",
  gemstones: "Recommend traditional ratnas only from lagna, functional benefics, and calculated strengths.",
  baby_name: "Suggest names that begin with the calculated nakshatra-pada syllable.",
  ascendant: "Give a concise Lagna reading from the calculated ascendant facts.",
  rahukaal: "Explain the calculated Rahu Kaal, Yamaganda, and Gulika windows for the given date and place.",
  panchanga_day: "Read the calculated daily panchanga for the given date and place.",
};

export function productNeedsChart(product: ProductId): boolean {
  return product !== "rahukaal" && product !== "panchanga_day";
}

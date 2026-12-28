export const KUNDLI_TAB_IDS = [
  "summary",
  "basic",
  "charts",
  "dasha",
  "career",
  "marriage",
  "business",
  "future",
  "horoscope",
  "report",
] as const;

export type KundliTabId = (typeof KUNDLI_TAB_IDS)[number];

export type LifeTabId = "career" | "marriage" | "business" | "future" | "horoscope";

export const DEFAULT_KUNDLI_TAB: KundliTabId = "summary";
export const MORE_DETAILS_TAB: KundliTabId = "report";

export const LIFE_TAB_IDS: readonly LifeTabId[] = ["career", "marriage", "business", "future", "horoscope"];

export const SUMMARY_CARD_TABS: ReadonlyArray<{ tab: LifeTabId; label: string }> = [
  { tab: "career", label: "Career" },
  { tab: "marriage", label: "Marriage" },
  { tab: "business", label: "Business" },
  { tab: "future", label: "Future" },
  { tab: "horoscope", label: "Horoscope" },
];

export function isKundliTabId(value: string | null | undefined): value is KundliTabId {
  return typeof value === "string" && (KUNDLI_TAB_IDS as readonly string[]).includes(value);
}

export function resolveKundliTab(value: string | null | undefined): KundliTabId {
  return isKundliTabId(value) ? value : DEFAULT_KUNDLI_TAB;
}

export function isLifeTabId(value: string | null | undefined): value is LifeTabId {
  return typeof value === "string" && (LIFE_TAB_IDS as readonly string[]).includes(value);
}

/** Where a "More details" action from a summary card should go. */
export function moreDetailsTargetForLifeTab(tab: LifeTabId): KundliTabId {
  return tab;
}

export function moreDetailsTarget(): KundliTabId {
  return MORE_DETAILS_TAB;
}

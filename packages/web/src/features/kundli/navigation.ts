import { GUIDE_CATEGORY_IDS, type GuideCategoryId } from "@vedic-astro/shared";

export const KUNDLI_TAB_IDS = ["about", ...GUIDE_CATEGORY_IDS, "horoscope", "technical"] as const;

export type KundliTabId = (typeof KUNDLI_TAB_IDS)[number];

export const TECHNICAL_VIEW_IDS = ["profile", "charts", "dashas", "topics", "reading"] as const;

export type TechnicalViewId = (typeof TECHNICAL_VIEW_IDS)[number];

export const DEFAULT_KUNDLI_TAB: KundliTabId = "about";

export const TAB_LABELS: Record<KundliTabId, string> = {
  about: "About you",
  family: "Love & Family",
  challenges: "Challenges & Luck",
  career: "Career & Money",
  home: "Home & Comfort",
  health: "Health",
  education: "Education",
  horoscope: "Horoscope",
  technical: "Technical Details",
};

const LEGACY_TABS: Record<string, { tab: KundliTabId; view?: TechnicalViewId }> = {
  summary: { tab: "about" },
  marriage: { tab: "family" },
  business: { tab: "career" },
  future: { tab: "challenges" },
  basic: { tab: "technical", view: "profile" },
  charts: { tab: "technical", view: "charts" },
  dasha: { tab: "technical", view: "dashas" },
  report: { tab: "technical", view: "reading" },
};

function legacy(value: string | null | undefined) {
  return value && Object.hasOwn(LEGACY_TABS, value) ? LEGACY_TABS[value] : undefined;
}

export function isKundliTabId(value: string | null | undefined): value is KundliTabId {
  return typeof value === "string" && (KUNDLI_TAB_IDS as readonly string[]).includes(value);
}

export function isGuideTabId(value: string | null | undefined): value is GuideCategoryId {
  return typeof value === "string" && (GUIDE_CATEGORY_IDS as readonly string[]).includes(value);
}

export function resolveKundliTab(value: string | null | undefined): KundliTabId {
  return isKundliTabId(value) ? value : (legacy(value)?.tab ?? DEFAULT_KUNDLI_TAB);
}

export function resolveTechnicalView(view: string | null | undefined, tab?: string | null): TechnicalViewId {
  if (view && (TECHNICAL_VIEW_IDS as readonly string[]).includes(view)) return view as TechnicalViewId;
  return legacy(tab)?.view ?? "profile";
}

export const NAV_GROUPS: ReadonlyArray<{ label: string; tabs: readonly KundliTabId[] }> = [
  { label: "Your reading", tabs: ["about", "horoscope"] },
  { label: "Life questions", tabs: GUIDE_CATEGORY_IDS },
  { label: "For experts", tabs: ["technical"] },
];

const NAV_ORDER = NAV_GROUPS.flatMap((group) => group.tabs);

export function adjacentTabs(tab: KundliTabId): { previous: KundliTabId | null; next: KundliTabId | null } {
  const index = NAV_ORDER.indexOf(tab);
  return { previous: NAV_ORDER[index - 1] ?? null, next: NAV_ORDER[index + 1] ?? null };
}

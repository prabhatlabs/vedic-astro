import type { GuideCategoryId, HoroscopePeriod, InsightGuide } from "@vedic-astro/shared";
import type { PolishOptions } from "../../../api/aiRequests.ts";
import type { KundliTabId } from "../navigation.ts";

const SUGGESTIONS: Record<Exclude<KundliTabId, "horoscope">, string[]> = {
  about: [
    "What are my biggest strengths?",
    "What should I focus on in this phase of life?",
    "Which habits would help me most?",
    "What kind of work suits my nature?",
  ],
  family: [
    "What helps my relationships grow stronger?",
    "What should I look for in a partner?",
    "How can I keep peace at home?",
  ],
  challenges: [
    "How can I handle difficult phases better?",
    "What brings out my luck?",
    "Where can I earn recognition?",
  ],
  career: [
    "What kind of work suits me best?",
    "How can I grow my income?",
    "What should I keep in mind before changing jobs?",
  ],
  home: [
    "What can help me buy a home?",
    "How can I make home life more peaceful?",
    "When is a supportive time for property?",
  ],
  health: [
    "Which daily habits suit me best?",
    "How can I manage stress?",
    "What should I pay attention to for my wellbeing?",
  ],
  education: [
    "How do I learn best?",
    "Which subjects suit my nature?",
    "Is learning something new later in life good for me?",
  ],
  technical: [
    "What stands out most in my chart?",
    "What does my current phase of life mean for me?",
    "Which areas of life are best supported?",
  ],
};

const PERIOD_WORDS: Record<HoroscopePeriod, string> = {
  daily: "today",
  weekly: "this week",
  monthly: "this month",
  yearly: "this year",
};

const CONTEXT_SUGGESTIONS = ["What does this mean for me day to day?", "What is the best first step?", "What should I be careful about?"];

export function suggestionsFor(tab: KundliTabId, period: HoroscopePeriod = "daily", hasContext = false): string[] {
  if (hasContext) return CONTEXT_SUGGESTIONS;
  if (tab === "horoscope") {
    const when = PERIOD_WORDS[period];
    return [`What should I focus on ${when}?`, `How should I approach work ${when}?`, `What should I avoid ${when}?`];
  }
  return SUGGESTIONS[tab];
}

export type SourceTarget = { tab: GuideCategoryId; answerId: string };

/** Finds the guide answer a citation refers to. Match against the original guide. */
export function resolveSource(guide: InsightGuide | undefined, citation: string): SourceTarget | null {
  const wanted = citation.trim().toLowerCase();
  for (const category of guide?.categories ?? []) {
    const answer = category.answers.find((item) => item.question.trim().toLowerCase() === wanted);
    if (answer) return { tab: category.id, answerId: answer.id };
  }
  return null;
}

export function friendlyAiError(error: unknown): string {
  const { code, status } = (error && typeof error === "object" ? error : {}) as { code?: string; status?: number };
  if (code === "AI_FACT_DRIFT" || code === "AI_QA_FAILED") return "That reply drifted from your reading, so we held it back. Please try again.";
  if (code === "MISSING_API_KEY") return "AI help is not available right now.";
  if (status === 429) return "That was a lot of requests at once. Please wait a moment and try again.";
  if (status === 0) return "We couldn't connect. Check your internet connection and try again.";
  if (code === "EMPTY_COMPLETION" || code === "FREEAI_INVALID_JSON") return "The reply came back incomplete. Please try again.";
  return "Something went wrong on our side. Please try again in a moment.";
}

export const STYLE_PRESETS = [
  { id: "original", label: "Original", hint: "As first written", options: { style: "standard", length: "standard" } },
  { id: "simpler", label: "Simpler", hint: "Easier, everyday words", options: { style: "simple", length: "standard" } },
  { id: "warmer", label: "Warmer", hint: "A gentler, kinder tone", options: { style: "warm", length: "standard" } },
  { id: "shorter", label: "Shorter", hint: "Just the essentials", options: { style: "standard", length: "short" } },
  { id: "detailed", label: "More detail", hint: "Fuller explanations", options: { style: "standard", length: "detailed" } },
] as const satisfies ReadonlyArray<{ id: string; label: string; hint: string; options: PolishOptions }>;

export const STYLE_LANGUAGES = [
  { id: "en", label: "English", lang: "en" },
  { id: "hi", label: "हिन्दी", lang: "hi" },
  { id: "Hinglish (Hindi in English script)", label: "Hinglish", lang: "hi-Latn" },
] as const;

export type StyleChoice = { preset: (typeof STYLE_PRESETS)[number]["id"]; language: (typeof STYLE_LANGUAGES)[number]["id"] };

export const ORIGINAL_STYLE: StyleChoice = { preset: "original", language: "en" };

export function isOriginal(choice: StyleChoice): boolean {
  return choice.preset === "original" && choice.language === "en";
}

export function styleKey(choice: StyleChoice): string {
  return `${choice.preset}|${choice.language}`;
}

export function styleOptions(choice: StyleChoice): PolishOptions {
  const preset = STYLE_PRESETS.find((item) => item.id === choice.preset)!;
  return { ...preset.options, language: choice.language };
}

export function styleLabel(choice: StyleChoice): string {
  const preset = STYLE_PRESETS.find((item) => item.id === choice.preset)!;
  const language = STYLE_LANGUAGES.find((item) => item.id === choice.language)!;
  if (choice.language === "en") return preset.label;
  return choice.preset === "original" ? language.label : `${preset.label} · ${language.label}`;
}

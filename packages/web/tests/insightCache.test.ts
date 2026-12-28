import { describe, expect, test } from "bun:test";
import { INSIGHT_SCHEMA_VERSION, type InsightBundle, type InsightDocument, type InsightRequest } from "@vedic-astro/shared";
import {
  INSIGHT_CACHE_MAX_ENTRIES,
  INSIGHT_CACHE_PREFIX,
  INSIGHT_CACHE_TTL_MS,
  clearInsightCache,
  insightCacheKey,
  markInsightCacheHit,
  normalizeInsightRequest,
  readCachedInsight,
  writeCachedInsight,
} from "../src/api/insightCache.ts";

class MemoryStorage implements Storage {
  private readonly data = new Map<string, string>();

  get length(): number {
    return this.data.size;
  }

  clear(): void {
    this.data.clear();
  }

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  key(index: number): string | null {
    return [...this.data.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

const BIRTH = {
  date_of_birth: "2003-04-20",
  time_of_birth: "17:35:00",
  timezone: "Asia/Kolkata",
  latitude: 22.130416,
  longitude: 81.87079,
};

const REQUEST: InsightRequest = {
  birth: BIRTH,
  evaluation: { date: "2026-12-25", time: "22:20:00", timezone: "Asia/Kolkata" },
  native: { name: "Prabhat Mishra", gender: "male" },
  product: "career",
};

function fakeDocument(cacheHit = false): InsightDocument {
  return {
    schema_version: INSIGHT_SCHEMA_VERSION,
    product: "career",
    title: "Career in simple words",
    summary: "Career reading summary.",
    tldr: {
      headline: "Work rewards patience.",
      points: [{ topic: "Your nature", body: "Steady effort is favoured." }],
    },
    sources: [{ label: "Classical tradition", detail: "Traditional themes.", kind: "classical" }],
    sections: [
      { id: "overview", kind: "overview", title: "Overview", paragraphs: ["Overview paragraph."] },
    ],
    guidance: ["Guidance."],
    cautions: ["Caution."],
    qualifications: ["Qualification."],
    meta: {
      product: "career",
      calculation_id: "calc-1",
      generated_at: "2026-12-25T00:00:00.000Z",
      interpret_version: "0.4.0",
      payload_version: "2.2.0",
      prompt_id: "parashari-insight",
      prompt_version: "4.0.0",
      content_version: "2.0.0",
      generation_mode: "deterministic",
      requested_models: [],
      served_model: null,
      freeai_id: null,
      usage: null,
      cache_hit: cacheHit,
    },
  };
}

function fakeBundle(): InsightBundle {
  const document = fakeDocument();
  return {
    kundli: { ...document, product: "kundli" },
    career: document,
    love: { ...document, product: "love" },
    business: { ...document, product: "business" },
    dasha_phal: { ...document, product: "dasha_phal" },
    horoscope: {
      daily: { ...document, product: "horoscope" },
      weekly: { ...document, product: "horoscope" },
      monthly: { ...document, product: "horoscope" },
      yearly: { ...document, product: "horoscope" },
    },
  };
}

describe("web insight cache", () => {
  test("normalizes evaluation clock time to minutes without altering birth time", () => {
    expect(normalizeInsightRequest(REQUEST)).toMatchObject({
      birth: { time_of_birth: "17:35:00" },
      evaluation: { time: "22:20" },
    });
    const secondsVariant: InsightRequest = {
      ...REQUEST,
      evaluation: { date: "2026-12-25", time: "22:20:59", timezone: "Asia/Kolkata" },
    };
    expect(insightCacheKey(secondsVariant)).toBe(insightCacheKey(REQUEST));
    expect(
      insightCacheKey({ ...REQUEST, birth: { ...BIRTH, time_of_birth: "17:35:30" } }),
    ).not.toBe(insightCacheKey(REQUEST));
  });

  test("keys include the schema version and request topic", () => {
    const key = insightCacheKey(REQUEST);
    expect(key.startsWith(`${INSIGHT_CACHE_PREFIX}${INSIGHT_SCHEMA_VERSION}:`)).toBe(true);
    expect(insightCacheKey({ ...REQUEST, product: "love" })).not.toBe(key);
    expect(insightCacheKey({ ...REQUEST, evaluation: { ...REQUEST.evaluation!, date: "2026-12-26" } })).not.toBe(key);
  });

  test("writes and reads documents within the TTL", () => {
    const storage = new MemoryStorage();
    const now = 1_800_000_000_000;
    const document = fakeDocument();
    writeCachedInsight(REQUEST, document, storage, now);
    expect(readCachedInsight<InsightDocument>(REQUEST, storage, now + 1000)).toEqual(document);
    expect(readCachedInsight<InsightDocument>(REQUEST, storage, now + INSIGHT_CACHE_TTL_MS + 1)).toBeNull();
    expect(storage.length).toBe(0);
  });

  test("evicts older entries beyond the max size", () => {
    const storage = new MemoryStorage();
    const now = 1_800_000_000_000;
    for (let index = 0; index < INSIGHT_CACHE_MAX_ENTRIES + 2; index += 1) {
      const variant: InsightRequest = {
        ...REQUEST,
        product: index % 2 === 0 ? "career" : "love",
        ...(index === 0 ? {} : { year: 2026 + index }),
      };
      writeCachedInsight(variant, fakeDocument(), storage, now + index);
    }
    expect(storage.length).toBeLessThanOrEqual(INSIGHT_CACHE_MAX_ENTRIES);
    const newest = readCachedInsight<InsightDocument>(
      { ...REQUEST, product: "love", year: 2026 + INSIGHT_CACHE_MAX_ENTRIES + 1 },
      storage,
      now + INSIGHT_CACHE_MAX_ENTRIES + 1,
    );
    expect(newest).not.toBeNull();
  });

  test("marks cache hits without mutating the cached source", () => {
    const document = fakeDocument(false);
    const marked = markInsightCacheHit(document);
    expect(marked.meta.cache_hit).toBe(true);
    expect(document.meta.cache_hit).toBe(false);

    const bundle = markInsightCacheHit(fakeBundle());
    expect(bundle.kundli.meta.cache_hit).toBe(true);
    expect(bundle.horoscope.yearly.meta.cache_hit).toBe(true);
  });

  test("rejects cached envelopes from older insight schema versions", () => {
    const storage = new MemoryStorage();
    const now = 1_800_000_000_000;
    writeCachedInsight(REQUEST, fakeDocument(), storage, now);
    const key = insightCacheKey(REQUEST);
    const raw = storage.getItem(key);
    expect(raw).not.toBeNull();
    const envelope = JSON.parse(raw!) as Record<string, unknown>;
    envelope.schema_version = "2.0.0";
    storage.setItem(key, JSON.stringify(envelope));
    expect(readCachedInsight<InsightDocument>(REQUEST, storage, now + 1000)).toBeNull();
    expect(storage.length).toBe(0);
    expect(INSIGHT_SCHEMA_VERSION).toBe("3.0.0");
  });

  test("ignores unavailable storage and clears cached entries", () => {
    const storage = new MemoryStorage();
    expect(readCachedInsight(REQUEST, null)).toBeNull();
    expect(() => writeCachedInsight(REQUEST, fakeDocument(), null)).not.toThrow();
    writeCachedInsight(REQUEST, fakeDocument(), storage, 1000);
    expect(storage.length).toBe(1);
    clearInsightCache(storage);
    expect(storage.length).toBe(0);
  });
});

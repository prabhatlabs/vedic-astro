import {
  INSIGHT_SCHEMA_VERSION,
  type InsightBundle,
  type InsightDocument,
  type InsightRequest,
} from "@vedic-astro/shared";

export const INSIGHT_CACHE_PREFIX = "vedic-insight:";
export const INSIGHT_CACHE_MAX_ENTRIES = 24;
export const INSIGHT_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

type CacheEnvelope<T> = {
  schema_version: string;
  saved_at: number;
  value: T;
};

function normalizeValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => normalizeValue(item));
  if (value && typeof value === "object") {
    const source = value as Record<string, unknown>;
    const result: Record<string, unknown> = {};
    for (const key of Object.keys(source).sort()) {
      const item = source[key];
      if (item !== undefined) result[key] = normalizeValue(item);
    }
    return result;
  }
  return value;
}

function normalizeClockTime(value: string): string {
  const match = /^(\d{2}):(\d{2})/.exec(value.trim());
  return match ? `${match[1]}:${match[2]}` : value.trim();
}

export function normalizeInsightRequest(request: InsightRequest): unknown {
  const copy: Record<string, unknown> = { ...request };
  if (request.evaluation) {
    copy.evaluation = {
      ...request.evaluation,
      time: normalizeClockTime(request.evaluation.time),
    };
  }
  if (request.native) {
    copy.native = {
      ...request.native,
      ...(request.native.name !== undefined ? { name: request.native.name.trim() } : {}),
    };
  }
  return normalizeValue(copy);
}

function fnv1a32(input: string, seed: number): string {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

function hashString(value: string): string {
  return `${fnv1a32(value, 0x811c9dc5)}${fnv1a32(value, 0x9e3779b9)}`;
}

export function insightCacheKey(request: InsightRequest): string {
  const normalized = JSON.stringify(normalizeInsightRequest(request));
  return `${INSIGHT_CACHE_PREFIX}${INSIGHT_SCHEMA_VERSION}:${hashString(normalized)}`;
}

function defaultStorage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

function readEnvelope<T>(raw: string): CacheEnvelope<T> | null {
  try {
    const parsed = JSON.parse(raw) as Partial<CacheEnvelope<T>>;
    if (
      parsed.schema_version !== INSIGHT_SCHEMA_VERSION ||
      typeof parsed.saved_at !== "number" ||
      !("value" in parsed)
    ) {
      return null;
    }
    return parsed as CacheEnvelope<T>;
  } catch {
    return null;
  }
}

function pruneCache(storage: Storage, now: number, keepKey: string): void {
  const keys: string[] = [];
  try {
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key?.startsWith(INSIGHT_CACHE_PREFIX)) keys.push(key);
    }
  } catch {
    return;
  }

  const entries: Array<{ key: string; savedAt: number }> = [];
  for (const key of keys) {
    try {
      const raw = storage.getItem(key);
      const envelope = raw ? readEnvelope<unknown>(raw) : null;
      if (!envelope || now - envelope.saved_at > INSIGHT_CACHE_TTL_MS || envelope.saved_at > now) {
        storage.removeItem(key);
        continue;
      }
      entries.push({ key, savedAt: envelope.saved_at });
    } catch {
      return;
    }
  }

  const excess = entries.length - INSIGHT_CACHE_MAX_ENTRIES;
  if (excess <= 0) return;
  const removable = entries
    .filter((entry) => entry.key !== keepKey)
    .sort((a, b) => a.savedAt - b.savedAt);
  for (let index = 0; index < excess && index < removable.length; index += 1) {
    const entry = removable[index];
    if (!entry) break;
    try {
      storage.removeItem(entry.key);
    } catch {
      return;
    }
  }
}

export function readCachedInsight<T>(
  request: InsightRequest,
  storage: Storage | null = defaultStorage(),
  now: number = Date.now(),
): T | null {
  if (!storage) return null;
  const key = insightCacheKey(request);
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    const envelope = readEnvelope<T>(raw);
    if (!envelope) {
      storage.removeItem(key);
      return null;
    }
    if (now - envelope.saved_at > INSIGHT_CACHE_TTL_MS || envelope.saved_at > now) {
      storage.removeItem(key);
      return null;
    }
    return envelope.value;
  } catch {
    return null;
  }
}

export function writeCachedInsight<T>(
  request: InsightRequest,
  value: T,
  storage: Storage | null = defaultStorage(),
  now: number = Date.now(),
): void {
  if (!storage) return;
  const key = insightCacheKey(request);
  const envelope: CacheEnvelope<T> = {
    schema_version: INSIGHT_SCHEMA_VERSION,
    saved_at: now,
    value,
  };
  try {
    storage.setItem(key, JSON.stringify(envelope));
    pruneCache(storage, now, key);
  } catch {
    // Storage may be full or unavailable (private browsing); caching is best-effort.
  }
}

export function clearInsightCache(storage: Storage | null = defaultStorage()): void {
  if (!storage) return;
  try {
    const keys: string[] = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key?.startsWith(INSIGHT_CACHE_PREFIX)) keys.push(key);
    }
    for (const key of keys) storage.removeItem(key);
  } catch {
    // Ignore unavailable storage.
  }
}

export function markInsightCacheHit<T extends InsightDocument | InsightBundle>(value: T): T {
  const clone = structuredClone(value);
  const mark = (document: InsightDocument) => {
    document.meta.cache_hit = true;
  };
  if ("schema_version" in clone) {
    mark(clone as InsightDocument);
  } else {
    const bundle = clone as InsightBundle;
    mark(bundle.kundli);
    mark(bundle.career);
    mark(bundle.love);
    mark(bundle.business);
    mark(bundle.dasha_phal);
    mark(bundle.horoscope.daily);
    mark(bundle.horoscope.weekly);
    mark(bundle.horoscope.monthly);
    mark(bundle.horoscope.yearly);
  }
  return clone;
}

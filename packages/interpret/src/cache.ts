import type { ChartResult } from "@vedic-astro/shared";
import type { ProductRequest } from "./facts.ts";
import {
  CONTENT_VERSION,
  INSIGHT_SCHEMA_VERSION,
  INTERPRET_PACKAGE_VERSION,
  PAYLOAD_VERSION,
  PROMPT_VERSION,
} from "./versions.ts";

export class LruCache<T> {
  private readonly entries = new Map<string, T>();

  constructor(private readonly maxEntries: number) {}

  get(key: string): T | undefined {
    const value = this.entries.get(key);
    if (value === undefined) return undefined;
    this.entries.delete(key);
    this.entries.set(key, value);
    return value;
  }

  set(key: string, value: T): void {
    if (this.entries.has(key)) this.entries.delete(key);
    this.entries.set(key, value);
    if (this.entries.size > this.maxEntries) {
      const oldest = this.entries.keys().next().value;
      if (oldest !== undefined) this.entries.delete(oldest);
    }
  }

  clear(): void {
    this.entries.clear();
  }

  get size(): number {
    return this.entries.size;
  }
}

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

function normalize(value: unknown): JsonValue {
  if (value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => normalize(item));
  }
  if (typeof value === "object" && value !== undefined) {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, item]) => item !== undefined)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, item]) => [key, normalize(item)] as const);
    const result: { [key: string]: JsonValue } = {};
    for (const [key, item] of entries) result[key] = item;
    return result;
  }
  return null;
}

export function stableStringify(value: unknown): string {
  return JSON.stringify(normalize(value));
}

function fnv1a32(input: string, seed: number): string {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

export function hashString(value: string): string {
  return `${fnv1a32(value, 0x811c9dc5)}${fnv1a32(value, 0x9e3779b9)}`;
}

function chartFingerprint(chart: ChartResult): unknown {
  const {
    calculation_id: _calculationId,
    calculated_at: _calculatedAt,
    provenance: _provenance,
    ...stable
  } = chart;
  return stable;
}

export function reportCacheKey(request: ProductRequest): string {
  const key = {
    schema_version: INSIGHT_SCHEMA_VERSION,
    interpret_version: INTERPRET_PACKAGE_VERSION,
    payload_version: PAYLOAD_VERSION,
    prompt_version: PROMPT_VERSION,
    content_version: CONTENT_VERSION,
    product: request.product,
    name: request.name?.trim() ?? null,
    gender: request.gender ?? null,
    partner_gender: request.partner_gender ?? null,
    question: request.question ?? null,
    year: request.year ?? null,
    period: request.period ?? null,
    exam_at: request.exam_at ?? null,
    evaluation_utc: request.evaluation_utc ?? request.chart?.dashas.evaluation_at ?? null,
    date: request.date ?? null,
    timezone: request.timezone ?? null,
    latitude: request.latitude ?? null,
    longitude: request.longitude ?? null,
    chart: request.chart ? chartFingerprint(request.chart) : null,
    partner: request.partner ? chartFingerprint(request.partner) : null,
  };
  return hashString(stableStringify(key));
}

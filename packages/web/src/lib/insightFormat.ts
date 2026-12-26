import { formatDate, formatDateTime, titleCase } from "./format.ts";

const ISO_DATE_TIME =
  /\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})\b/g;
const ISO_DATE = /\b\d{4}-\d{2}-\d{2}\b/g;
const SNAKE_CASE = /\b[A-Za-z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)+\b/g;
const DOTTED_WORDS = /\b([A-Za-z][A-Za-z0-9]*)\.([A-Za-z])/g;
const LONG_DECIMAL = /\b\d+\.\d{4,}\b/g;

function humanizeSnakeCase(value: string): string {
  return value.replace(SNAKE_CASE, (token) => token.split("_").join(" "));
}

function humanizeDottedWords(value: string): string {
  let next = value;
  while (DOTTED_WORDS.test(next)) {
    next = next.replace(DOTTED_WORDS, "$1 $2");
    DOTTED_WORDS.lastIndex = 0;
  }
  return next;
}

function roundLongDecimals(value: string): string {
  return value.replace(LONG_DECIMAL, (token) => {
    const rounded = Number(token).toFixed(3);
    return rounded.replace(/\.?0+$/, "");
  });
}

function humanizeBooleans(value: string): string {
  return value.replace(/\btrue\b/gi, "yes").replace(/\bfalse\b/gi, "no");
}

export function formatInsightText(text: string, timeZone?: string): string {
  let next = text.replace(ISO_DATE_TIME, (value) => formatDateTime(value, timeZone));
  next = next.replace(ISO_DATE, (value) => formatDate(value));
  next = humanizeSnakeCase(next);
  next = humanizeDottedWords(next);
  next = roundLongDecimals(next);
  next = humanizeBooleans(next);
  return next;
}

export function formatInsightFact(fact: string, timeZone?: string): string {
  const match = fact.match(/^([A-Za-z][A-Za-z0-9_.\- ]{0,80}):\s+(.+)$/);
  if (!match) return formatInsightText(fact, timeZone);

  const key = formatInsightText(match[1] ?? "", timeZone);
  const value = formatInsightText(match[2] ?? "", timeZone);
  return `${titleCase(key)}: ${value}`;
}

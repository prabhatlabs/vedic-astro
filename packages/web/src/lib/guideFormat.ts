const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function monthYear(iso: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-US", { month: "numeric", year: "numeric", timeZone }).formatToParts(new Date(iso));
  const month = Number(parts.find((p) => p.type === "month")?.value);
  return `${MONTHS[month - 1]} ${parts.find((p) => p.type === "year")?.value}`;
}

export function formatGuideRange(start: string, end: string, timeZone: string): string {
  return `${monthYear(start, timeZone)} to ${monthYear(end, timeZone)}`;
}

/** Addresses the reader by first name at the start of a passage. */
export function personalise(text: string, fullName: string): string {
  const first = fullName.trim().split(/\s+/)[0];
  if (!first) return text;
  const rest = /^[A-Z][a-z]*\b/.test(text) && !/^I\b/.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text;
  return `${first}, ${rest}`;
}

export function formatDashaBalance(days: number): string {
  const total = Math.round(days);
  const years = Math.floor(total / 360);
  const months = Math.floor((total % 360) / 30);
  return `${years}y ${months}m ${total % 30}d`;
}

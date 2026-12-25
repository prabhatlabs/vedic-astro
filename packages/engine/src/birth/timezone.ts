import { EngineError } from "../errors.ts";
import type { Disambiguation } from "@vedic-astro/shared";

export type ResolvedBirthTime = {
  local_datetime: string;
  timezone: string;
  utc_datetime: string;
  utc_offset: string;
  disambiguation: Disambiguation | "unique";
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

function parseDate(date: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) {
    throw new EngineError("INVALID_DATE", "date_of_birth must be YYYY-MM-DD");
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  try {
    Temporal.PlainDate.from({ year, month, day }, { overflow: "reject" });
  } catch {
    throw new EngineError("INVALID_DATE", `Invalid calendar date: ${date}`);
  }
  return { year, month, day };
}

function parseTime(time: string): { hour: number; minute: number; second: number } {
  const match = /^(\d{2}):(\d{2}):(\d{2})$/.exec(time);
  if (!match) {
    throw new EngineError("INVALID_TIME", "time_of_birth must be HH:mm:ss");
  }
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = Number(match[3]);
  if (hour > 23 || minute > 59 || second > 59) {
    throw new EngineError("INVALID_TIME", `Invalid local time: ${time}`);
  }
  return { hour, minute, second };
}

function formatOffset(offsetNanoseconds: number): string {
  const totalMinutes = Math.round(offsetNanoseconds / 60_000_000_000);
  const sign = totalMinutes < 0 ? "-" : "+";
  const absolute = Math.abs(totalMinutes);
  const hours = String(Math.floor(absolute / 60)).padStart(2, "0");
  const minutes = String(absolute % 60).padStart(2, "0");
  return `${sign}${hours}:${minutes}`;
}

export function resolveLocalDateTime(
  date: string,
  time: string,
  timezone: string,
  disambiguation?: Disambiguation,
): ResolvedBirthTime {
  const parts = { ...parseDate(date), ...parseTime(time) };

  try {
    Temporal.ZonedDateTime.from(
      { ...parts, timeZone: timezone },
      { disambiguation: "compatible" },
    );
  } catch {
    throw new EngineError("INVALID_TIMEZONE", `Invalid IANA timezone: ${timezone}`);
  }

  let zoned: Temporal.ZonedDateTime;
  let used: Disambiguation | "unique" = "unique";

  try {
    zoned = Temporal.ZonedDateTime.from(
      { ...parts, timeZone: timezone },
      { disambiguation: "reject" },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("nonexistent")) {
      throw new EngineError(
        "NONEXISTENT_LOCAL_TIME",
        `Local time ${date}T${time} does not exist in ${timezone} because of a DST gap`,
      );
    }
    if (message.includes("ambiguous")) {
      if (!disambiguation) {
        throw new EngineError(
          "AMBIGUOUS_LOCAL_TIME",
          `Local time ${date}T${time} is ambiguous in ${timezone}; pass disambiguation earlier or later`,
        );
      }
      zoned = Temporal.ZonedDateTime.from(
        { ...parts, timeZone: timezone },
        { disambiguation },
      );
      used = disambiguation;
    } else {
      throw new EngineError("INVALID_TIMEZONE", message);
    }
  }

  const utc = zoned.toInstant().toZonedDateTimeISO("UTC");
  return {
    local_datetime: `${date}T${time}`,
    timezone,
    utc_datetime: utc.toInstant().toString(),
    utc_offset: formatOffset(zoned.offsetNanoseconds),
    disambiguation: used,
    ...parts,
  };
}

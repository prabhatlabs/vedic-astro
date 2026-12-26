import type {
  CalculationRequest,
  EvaluationInput,
  HoroscopePeriod,
  InsightRequest,
  ProductId,
} from "@vedic-astro/shared";

export type Gender = "male" | "female";

export type BirthForm = {
  full_name: string;
  gender: Gender;
  date_of_birth: string;
  time_of_birth: string;
  place_of_birth: string;
  timezone: string;
  latitude: string;
  longitude: string;
};

export function browserTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

export function timeZoneOptions(selected = browserTimeZone()): string[] {
  const supported =
    typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : ["UTC"];
  return supported.includes(selected) ? supported : [selected, ...supported];
}

export function clockTime(time: string): string {
  return /^\d{2}:\d{2}/.test(time) ? time.slice(0, 5) : time;
}

export function createInitialForm(): BirthForm {
  return {
    full_name: "Prabhat Mishra",
    gender: "male",
    date_of_birth: "2003-04-20",
    time_of_birth: "17:35",
    place_of_birth: "Bilaspur, Chhattisgarh, India",
    timezone: browserTimeZone(),
    latitude: "22.130416",
    longitude: "81.87079",
  };
}

export const INITIAL_FORM: BirthForm = createInitialForm();

export function padTime(time: string): string {
  const clock = clockTime(time);
  return /^\d{2}:\d{2}$/.test(clock) ? `${clock}:00` : time;
}

export function currentEvaluation(timezone: string, now = new Date()): EvaluationInput {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const read = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return {
    date: `${read("year")}-${read("month")}-${read("day")}`,
    time: `${read("hour")}:${read("minute")}:${read("second")}`,
    timezone,
  };
}

export function buildCalculationRequest(
  form: BirthForm,
  evaluation?: EvaluationInput,
): CalculationRequest {
  const request: CalculationRequest = {
    birth: {
      date_of_birth: form.date_of_birth,
      time_of_birth: padTime(form.time_of_birth),
      timezone: form.timezone,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
    },
  };
  if (evaluation) request.evaluation = evaluation;
  return request;
}

export type InsightRequestOptions = {
  evaluation?: EvaluationInput;
  product?: ProductId;
  period?: HoroscopePeriod;
  year?: number;
  bundle?: boolean;
};

export function buildInsightRequest(form: BirthForm, options: InsightRequestOptions = {}): InsightRequest {
  const request: InsightRequest = {
    ...buildCalculationRequest(form, options.evaluation),
    native: {
      name: form.full_name.trim(),
      gender: form.gender,
    },
  };
  if (options.bundle) request.bundle = true;
  if (options.product && options.product !== "kundli") request.product = options.product;
  if (options.period) request.period = options.period;
  if (options.year !== undefined) request.year = options.year;
  return request;
}

export type FormErrors = Partial<Record<keyof BirthForm, string>>;

export function validateBirthForm(form: BirthForm): FormErrors {
  const errors: FormErrors = {};
  if (!form.full_name.trim()) errors.full_name = "Enter a full name.";
  if (!form.date_of_birth) errors.date_of_birth = "Enter a birth date.";
  if (!form.time_of_birth) errors.time_of_birth = "Enter a birth time.";
  if (!form.place_of_birth.trim()) errors.place_of_birth = "Enter a birth place.";
  if (!form.timezone.trim()) errors.timezone = "Enter an IANA timezone.";

  const latitude = Number(form.latitude);
  const longitude = Number(form.longitude);
  const missingCoordinates =
    !form.latitude.trim() ||
    !form.longitude.trim() ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180;
  if (missingCoordinates) {
    errors.place_of_birth = errors.place_of_birth ?? "Select a birth place from the suggestions.";
  }
  return errors;
}

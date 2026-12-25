import type { CalculationRequest } from "@vedic-astro/shared";

export type BirthForm = {
  date_of_birth: string;
  time_of_birth: string;
  timezone: string;
  latitude: string;
  longitude: string;
};

export function padTime(time: string): string {
  return /^\d{2}:\d{2}$/.test(time) ? `${time}:00` : time;
}

export function buildCalculationRequest(form: BirthForm): CalculationRequest {
  return {
    birth: {
      date_of_birth: form.date_of_birth,
      time_of_birth: padTime(form.time_of_birth),
      timezone: form.timezone,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
    },
  };
}

export type PlaceSuggestion = {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
  timezone?: string;
};

type OpenMeteoPlace = {
  id?: number;
  name?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  country?: string;
  admin1?: string;
  admin2?: string;
};

type OpenMeteoResponse = {
  results?: OpenMeteoPlace[];
};

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

export function formatPlaceLabel(place: {
  name?: string;
  admin1?: string;
  admin2?: string;
  country?: string;
}): string {
  const parts = [place.name, place.admin1, place.country]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part));
  return [...new Set(parts)].join(", ");
}

export function parsePlaceResults(payload: unknown): PlaceSuggestion[] {
  if (!payload || typeof payload !== "object") return [];
  const results = (payload as OpenMeteoResponse).results;
  if (!Array.isArray(results)) return [];

  const seen = new Set<string>();
  return results.flatMap((place) => {
    if (
      typeof place.name !== "string" ||
      typeof place.latitude !== "number" ||
      typeof place.longitude !== "number"
    ) {
      return [];
    }
    const label = formatPlaceLabel(place);
    if (!label || seen.has(label)) return [];
    seen.add(label);
    return [
      {
        id: String(place.id ?? `${place.latitude},${place.longitude},${label}`),
        label,
        latitude: place.latitude,
        longitude: place.longitude,
        ...(place.timezone ? { timezone: place.timezone } : {}),
      },
    ];
  });
}

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<PlaceSuggestion[]> {
  const name = query.trim();
  if (name.length < 2) return [];

  const url = new URL(GEOCODING_URL);
  url.searchParams.set("name", name);
  url.searchParams.set("count", "8");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");

  const response = await fetch(url, signal ? { signal } : undefined);
  if (!response.ok) {
    throw new Error("Place search failed.");
  }
  return parsePlaceResults(await response.json());
}

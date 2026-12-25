export const LOCAL_BACKEND = "http://127.0.0.1:8787";
export const PROD_BACKEND = "https://api.vediccharts.workers.dev";

export type WebCommand = "dev" | "build" | "preview";

export function resolveProxyTarget(prod: boolean): string {
  return prod ? PROD_BACKEND : LOCAL_BACKEND;
}

export function resolveApiBase(command: WebCommand, prod: boolean): string {
  return command === "build" && prod ? PROD_BACKEND : "";
}

export function apiUrl(path: string, apiBase = ""): string {
  const base = apiBase.replace(/\/$/, "");
  return `${base}${path}`;
}

import { describe, expect, test } from "bun:test";
import {
  LOCAL_BACKEND,
  PROD_BACKEND,
  apiUrl,
  resolveApiBase,
  resolveProxyTarget,
} from "../src/backend.ts";

describe("web backend targeting", () => {
  test("keeps the local proxy target when the prod flag is off", () => {
    expect(resolveProxyTarget(false)).toBe(LOCAL_BACKEND);
    expect(resolveApiBase("build", false)).toBe("");
    expect(apiUrl("/v1/charts")).toBe("/v1/charts");
  });

  test("points the proxy and prod build at the deployed backend", () => {
    expect(resolveProxyTarget(true)).toBe(PROD_BACKEND);
    expect(resolveApiBase("dev", true)).toBe("");
    expect(resolveApiBase("preview", true)).toBe("");
    expect(resolveApiBase("build", true)).toBe(PROD_BACKEND);
    expect(apiUrl("/v1/insights", PROD_BACKEND)).toBe(
      "https://api.vediccharts.workers.dev/v1/insights",
    );
  });
});

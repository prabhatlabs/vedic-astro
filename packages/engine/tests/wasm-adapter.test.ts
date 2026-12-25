import { describe, expect, test } from "bun:test";
import "../src/astronomy/use-native.ts";
import { join } from "node:path";
import { calculateChart } from "../src/calculation/orchestrator.ts";
import type { ChartResult } from "@vedic-astro/shared";

const BIRTH = {
  date_of_birth: "2000-05-15",
  time_of_birth: "10:30:00",
  timezone: "Asia/Kolkata",
  latitude: 21.2514,
  longitude: 81.6296,
};

const LONGITUDE_TOLERANCE = 1e-6;

function nativeChart(): ChartResult {
  return calculateChart({
    birth: BIRTH,
    evaluation: {
      date: "2026-12-25",
      time: "12:00:00",
      timezone: "Asia/Kolkata",
    },
  });
}

async function wasmChart(): Promise<ChartResult> {
  const proc = Bun.spawn(["bun", join(import.meta.dir, "wasm-chart.ts")], {
    stdout: "pipe",
    stderr: "pipe",
  });
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  if (exitCode !== 0) {
    throw new Error(stderr || `WASM chart process exited with ${exitCode}`);
  }
  return JSON.parse(stdout) as ChartResult;
}

describe("WASM adapter", () => {
  test("matches the native CLI chart within a tight longitude tolerance", async () => {
    const native = nativeChart();
    const wasm = await wasmChart();

    expect(wasm.provenance.library).toBe("swe3wasm");
    expect(Math.abs(wasm.lagna.longitude - native.lagna.longitude)).toBeLessThan(LONGITUDE_TOLERANCE);
    expect(wasm.lagna.rashi).toBe(native.lagna.rashi);
    expect(wasm.panchanga.tithi.number).toBe(native.panchanga.tithi.number);
    expect(wasm.daily_panchanga.kind).toBe("daily_local");
    expect(wasm.strengths.shadbala.grahas).toHaveLength(7);
    expect(wasm.yogas.length).toBe(native.yogas.length);

    for (const nativeGraha of native.grahas) {
      const wasmGraha = wasm.grahas.find((graha) => graha.graha === nativeGraha.graha);
      expect(wasmGraha).toBeDefined();
      expect(Math.abs((wasmGraha?.longitude ?? 0) - nativeGraha.longitude)).toBeLessThan(LONGITUDE_TOLERANCE);
      expect(wasmGraha?.rashi).toBe(nativeGraha.rashi);
      expect(wasmGraha?.nakshatra).toBe(nativeGraha.nakshatra);
      expect(wasmGraha?.pada).toBe(nativeGraha.pada);
    }
  });
});

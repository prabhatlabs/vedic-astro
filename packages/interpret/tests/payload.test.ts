import { describe, expect, test } from "bun:test";
import { buildInterpretPayload, serializeInterpretPayload } from "../src/payload.ts";
import { sampleChart } from "./fixture.ts";

describe("interpret payload", () => {
  test("keeps D1 D9 D10 and drops distant pratyantardashas", () => {
    const payload = buildInterpretPayload(sampleChart());

    expect(Object.keys(payload.charts).sort()).toEqual(["D1", "D10", "D9"]);
    expect(payload.lagna.rashi).toBe("Kanya");
    expect(payload.grahas.find((graha) => graha.graha === "Chandra")?.degree_in_rashi).toBe(27.6282);
    expect(payload.dashas.mahadasha_timeline.map((item) => item.lord)).toEqual(["Budha", "Shukra"]);
    expect(payload.dashas.focus?.mahadasha.lord).toBe("Shukra");
    expect(payload.dashas.focus?.antardasha?.lord).toBe("Shani");
    expect(payload.dashas.focus?.pratyantardasha?.lord).toBe("Shukra");
    expect(payload.dashas.focus?.previous_antardasha?.lord).toBe("Guru");
    expect(payload.dashas.focus?.next_antardasha?.lord).toBe("Budha");
    expect(payload.dashas.current_mahadasha_antardashas).toHaveLength(3);

    const serialized = serializeInterpretPayload(payload);
    expect(serialized.includes("\n")).toBe(false);
    expect(serialized).not.toContain("Budha.Guru.Rahu");
    expect(serialized).not.toContain("Shukra.Guru.distant");
    expect(serialized).toContain("Shukra.Shani.Shukra");
    expect(serialized.length).toBeLessThan(JSON.stringify(sampleChart()).length);
  });
});

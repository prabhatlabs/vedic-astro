import { describe, expect, test } from "bun:test";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sampleChart } from "./fixture.ts";

describe("interpret CLI", () => {
  test("dry-run writes a product fact payload from a chart file", async () => {
    const dir = await mkdtemp(join(tmpdir(), "vedic-interpret-"));
    const chartPath = join(dir, "chart.json");
    await Bun.write(chartPath, `${JSON.stringify(sampleChart(), null, 2)}\n`);

    const proc = Bun.spawn(
      [
        "bun",
        join(import.meta.dir, "../src/cli.ts"),
        "--product",
        "career",
        "--chart",
        chartPath,
        "--out",
        dir,
        "--dry-run",
      ],
      { stdout: "pipe", stderr: "pipe" },
    );

    const exitCode = await proc.exited;
    const stderr = await new Response(proc.stderr).text();
    expect(exitCode).toBe(0);
    expect(stderr).toContain("Wrote ");

    const payloadFile = [...new Bun.Glob("*.payload.json").scanSync(dir)][0];
    expect(payloadFile).toBeString();
    const payload = await Bun.file(join(dir, payloadFile!)).json();
    expect(payload.product).toBe("career");
    expect(payload.natal.lagna.rashi).toBe("Kanya");
    expect(payload.natal.charts.D2).toBeUndefined();
    expect(payload.facts.mangal_dosha.status).toBeString();
  });
});

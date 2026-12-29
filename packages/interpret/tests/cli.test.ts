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

  test("generates a deterministic sectioned report from a chart file", async () => {
    const dir = await mkdtemp(join(tmpdir(), "vedic-interpret-"));
    const chartPath = join(dir, "chart.json");
    await Bun.write(chartPath, `${JSON.stringify(sampleChart(), null, 2)}\n`);

    const proc = Bun.spawn(
      [
        "bun",
        join(import.meta.dir, "../src/cli.ts"),
        "--product",
        "kundli",
        "--chart",
        chartPath,
        "--out",
        dir,
      ],
      { stdout: "pipe", stderr: "pipe" },
    );

    const exitCode = await proc.exited;
    const stderr = await new Response(proc.stderr).text();
    expect(exitCode).toBe(0);
    expect(stderr).toContain("Generated deterministically");

    const reportFile = [...new Bun.Glob("insight-kundli-*.json").scanSync(dir)].find(
      (file) => !file.endsWith(".meta.json") && !file.endsWith(".payload.json"),
    );
    expect(reportFile).toBeString();
    const report = await Bun.file(join(dir, reportFile!)).json();
    expect(report.schema_version).toBe("4.0.0");
    expect(report.tldr.points.length).toBeGreaterThan(0);
    expect(report.sources.length).toBeGreaterThan(0);
    expect(report.product).toBe("kundli");
    expect(report.meta.generation_mode).toBe("deterministic");
    expect(report.meta.served_model).toBeNull();
    expect(report.sections.map((section: { id: string }) => section.id)).toContain("ascendant");
    expect(report.sections.map((section: { id: string }) => section.id)).toContain("gemstones");
  });

  test("--qa passes a clean generated report", async () => {
    const dir = await mkdtemp(join(tmpdir(), "vedic-interpret-qa-"));
    const chartPath = join(dir, "chart.json");
    await Bun.write(chartPath, `${JSON.stringify(sampleChart(), null, 2)}\n`);

    const proc = Bun.spawn(
      [
        "bun",
        join(import.meta.dir, "../src/cli.ts"),
        "--product",
        "kundli",
        "--chart",
        chartPath,
        "--out",
        dir,
        "--qa",
      ],
      { stdout: "pipe", stderr: "pipe" },
    );

    const exitCode = await proc.exited;
    const stderr = await new Response(proc.stderr).text();
    expect(exitCode).toBe(0);
    expect(stderr).toContain("QA passed");
  });

});

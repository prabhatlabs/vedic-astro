import { describe, expect, test } from "bun:test";
import { mkdtemp, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("CLI JSON file output", () => {
  test("writes a timestamped chart file", async () => {
    const dir = await mkdtemp(join(tmpdir(), "vedic-calc-"));
    const proc = Bun.spawn(
      [
        "bun",
        join(import.meta.dir, "../src/cli.ts"),
        "--date",
        "2003-04-20",
        "--time",
        "17:35:00",
        "--timezone",
        "Asia/Kolkata",
        "--lat",
        "22.130416",
        "--lon",
        "81.87079",
        "--out",
        dir,
      ],
      { stdout: "pipe", stderr: "pipe" },
    );

    const exitCode = await proc.exited;
    const stderr = await new Response(proc.stderr).text();
    expect(exitCode).toBe(0);
    expect(stderr).toContain("Wrote ");

    const files = (await readdir(dir)).filter((name) => name.endsWith(".json"));
    expect(files).toHaveLength(1);
    expect(files[0]).toMatch(/^chart-2003-04-20-173500-.*Z\.json$/);

    const result = await Bun.file(join(dir, files[0]!)).json();
    expect(result.lagna.rashi).toBe("Kanya");
    expect(result.grahas.find((graha: { graha: string }) => graha.graha === "Chandra").rashi).toBe(
      "Vrishchika",
    );
    expect(result.calculated_at).toBeString();
  });
});

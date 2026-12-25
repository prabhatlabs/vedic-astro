#!/usr/bin/env bun

import "./astronomy/use-native.ts";
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { EngineError } from "./errors.ts";
import { calculateChart } from "./calculation/orchestrator.ts";
import type {
  Ayanamsa,
  CalculationConfig,
  ChartResult,
  Disambiguation,
  NodeMode,
  TimeQuality,
} from "@vedic-astro/shared";

type CliArgs = {
  date?: string;
  time?: string;
  timezone?: string;
  lat?: string;
  lon?: string;
  ayanamsa?: string;
  nodes?: string;
  houseMethod?: string;
  uncertaintyMinutes?: string;
  timeQuality?: string;
  disambiguation?: string;
  transitDate?: string;
  transitTime?: string;
  transitTimezone?: string;
  transitDisambiguation?: string;
  out?: string;
  stdout: boolean;
  help: boolean;
};

const BOOLEAN_FLAGS = new Set(["--stdout", "--help", "-h"]);

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = { stdout: false, help: false };

  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (!key) continue;

    if (BOOLEAN_FLAGS.has(key)) {
      if (key === "--stdout") args.stdout = true;
      if (key === "--help" || key === "-h") args.help = true;
      continue;
    }

    const value = argv[i + 1];
    if (!key.startsWith("--") || value === undefined || value.startsWith("--")) {
      throw new EngineError("CLI", `Missing value for ${key}`);
    }

    switch (key) {
      case "--date":
        args.date = value;
        break;
      case "--time":
        args.time = value;
        break;
      case "--timezone":
        args.timezone = value;
        break;
      case "--lat":
        args.lat = value;
        break;
      case "--lon":
        args.lon = value;
        break;
      case "--ayanamsa":
        args.ayanamsa = value;
        break;
      case "--nodes":
        args.nodes = value;
        break;
      case "--house-method":
        args.houseMethod = value;
        break;
      case "--uncertainty-minutes":
        args.uncertaintyMinutes = value;
        break;
      case "--time-quality":
        args.timeQuality = value;
        break;
      case "--disambiguation":
        args.disambiguation = value;
        break;
      case "--transit-date":
        args.transitDate = value;
        break;
      case "--transit-time":
        args.transitTime = value;
        break;
      case "--transit-timezone":
        args.transitTimezone = value;
        break;
      case "--transit-disambiguation":
        args.transitDisambiguation = value;
        break;
      case "--out":
        args.out = value;
        break;
      default:
        throw new EngineError("CLI", `Unknown flag ${key}`);
    }
    i += 1;
  }

  return args;
}

function required(value: string | undefined, flag: string): string {
  if (!value) {
    throw new EngineError("CLI", `Missing required flag ${flag}`);
  }
  return value;
}

function printHelp(): void {
  process.stdout.write(`Usage:
  bun run calc -- --date YYYY-MM-DD --time HH:mm:ss --timezone IANA --lat LAT --lon LON

Writes a timestamped JSON file under ./output by default.

Options:
  --out PATH              Write to a file, or into a directory if PATH has no .json suffix
  --stdout                Also print the full JSON to the terminal
  --ayanamsa lahiri|raman|krishnamurti|yukteshwar|true_citra
  --nodes mean|true
  --house-method whole_sign|sripati
  --uncertainty-minutes N
  --time-quality exact|rounded|estimated|unknown|user_provided
  --disambiguation earlier|later
  --transit-date --transit-time --transit-timezone
`);
}

function fileTimestamp(iso: string): string {
  return iso.replaceAll(":", "").replaceAll(".", "").replace("Z", "Z");
}

function defaultFileName(result: ChartResult): string {
  const birth = result.birth_input.local_datetime.replaceAll(":", "").replace("T", "-");
  return `chart-${birth}-${fileTimestamp(result.calculated_at)}.json`;
}

function resolveOutputPath(out: string | undefined, result: ChartResult): string {
  const fileName = defaultFileName(result);
  if (!out) {
    return resolve(process.cwd(), "output", fileName);
  }

  const absolute = resolve(process.cwd(), out);
  if (out.endsWith(".json")) {
    return absolute;
  }
  return resolve(absolute, fileName);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }

  const configuration: Partial<CalculationConfig> = {};
  if (args.ayanamsa) configuration.ayanamsa = args.ayanamsa as Ayanamsa;
  if (args.nodes) configuration.node_mode = args.nodes as NodeMode;
  if (args.houseMethod) configuration.house_method = args.houseMethod as CalculationConfig["house_method"];
  if (args.uncertaintyMinutes) configuration.uncertainty_minutes = Number(args.uncertaintyMinutes);

  const birth = {
    date_of_birth: required(args.date, "--date"),
    time_of_birth: required(args.time, "--time"),
    timezone: required(args.timezone, "--timezone"),
    latitude: Number(required(args.lat, "--lat")),
    longitude: Number(required(args.lon, "--lon")),
    ...(args.timeQuality ? { time_quality: args.timeQuality as TimeQuality } : {}),
    ...(args.disambiguation ? { disambiguation: args.disambiguation as Disambiguation } : {}),
  };

  const request = {
    birth,
    configuration,
    ...(args.transitDate && args.transitTime && args.transitTimezone
      ? {
          evaluation: {
            date: args.transitDate,
            time: args.transitTime,
            timezone: args.transitTimezone,
            ...(args.transitDisambiguation
              ? { disambiguation: args.transitDisambiguation as Disambiguation }
              : {}),
          },
        }
      : {}),
  };

  const result = calculateChart(request);
  const json = `${JSON.stringify(result, null, 2)}\n`;
  const outputPath = resolveOutputPath(args.out, result);

  await mkdir(dirname(outputPath), { recursive: true });
  await Bun.write(outputPath, json);

  process.stderr.write(`Wrote ${outputPath}\n`);
  if (args.stdout) {
    process.stdout.write(json);
  }
}

try {
  await main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

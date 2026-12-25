#!/usr/bin/env bun

import { calculateChart, resolveLocalDateTime, type BirthInput, type ChartResult } from "@vedic-astro/engine";
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { InterpretError } from "./errors.ts";
import { buildProductPayload, serializeProductPayload, type ProductRequest } from "./facts.ts";
import { insightLooksLikeChartDump, parseInsightJson } from "./insight.ts";
import { completeInsightJson, resolveModelConfig } from "./openrouter.ts";
import { assertChartResult } from "./payload.ts";
import { productNeedsChart, resolveProduct, type HoroscopePeriod, type ProductId } from "./products.ts";
import { buildUserMessage, loadInsightPrompt } from "./prompt.ts";
import { buildReportMeta, defaultReportFileName, renderInsightDocument } from "./report.ts";

type CliArgs = {
  product?: string;
  chart?: string;
  partner?: string;
  question?: string;
  year?: string;
  period?: string;
  examAt?: string;
  date?: string;
  time?: string;
  timezone?: string;
  lat?: string;
  lon?: string;
  gender?: string;
  partnerGender?: string;
  out?: string;
  stdout: boolean;
  dryRun: boolean;
  help: boolean;
};

const BOOLEAN_FLAGS = new Set(["--stdout", "--dry-run", "--help", "-h"]);

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = { stdout: false, dryRun: false, help: false };

  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (!key) continue;

    if (BOOLEAN_FLAGS.has(key)) {
      if (key === "--stdout") args.stdout = true;
      if (key === "--dry-run") args.dryRun = true;
      if (key === "--help" || key === "-h") args.help = true;
      continue;
    }

    const value = argv[i + 1];
    if (!key.startsWith("--") || value === undefined || value.startsWith("--")) {
      throw new InterpretError("CLI", `Missing value for ${key}`);
    }

    switch (key) {
      case "--product":
        args.product = value;
        break;
      case "--chart":
        args.chart = value;
        break;
      case "--partner":
        args.partner = value;
        break;
      case "--question":
        args.question = value;
        break;
      case "--year":
        args.year = value;
        break;
      case "--period":
        args.period = value;
        break;
      case "--exam-at":
        args.examAt = value;
        break;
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
      case "--gender":
        args.gender = value;
        break;
      case "--partner-gender":
        args.partnerGender = value;
        break;
      case "--out":
        args.out = value;
        break;
      default:
        throw new InterpretError("CLI", `Unknown flag ${key}`);
    }
    i += 1;
  }

  return args;
}

function printHelp(): void {
  process.stdout.write(`Usage:
  bun run interpret -- --product career --chart output/chart.json
  bun run interpret -- --product matching --chart a.json --partner b.json
  bun run interpret -- --product rahukaal --date 2026-12-25 --timezone Asia/Kolkata --lat 22.13 --lon 81.87

Calculates product facts and returns structured JSON insights.

Options:
  --product NAME     Catalog product, default kundli
  --chart PATH       Phase 1 ChartResult JSON
  --partner PATH     Second chart for matching
  --question TEXT    Question for ask_question
  --year YYYY        Year for varshphal or yearly horoscope
  --period NAME      daily|weekly|monthly|yearly
  --exam-at ISO      Exam datetime in UTC
  --gender NAME      male|female for matching
  --partner-gender NAME
  --date --time --timezone --lat --lon
  --out PATH         Write to a .json file or directory
  --stdout           Print the insight JSON
  --dry-run          Build the fact payload without calling OpenRouter
`);
}

function resolveOutputPath(out: string | undefined, fileName: string): string {
  if (!out) return resolve(process.cwd(), "output", fileName);
  const absolute = resolve(process.cwd(), out);
  if (out.endsWith(".json")) return absolute;
  return resolve(absolute, fileName);
}

async function readChart(path: string): Promise<ChartResult> {
  const chartPath = resolve(process.cwd(), path);
  const file = Bun.file(chartPath);
  if (!(await file.exists())) {
    throw new InterpretError("CHART_MISSING", `Chart file not found: ${chartPath}`);
  }
  try {
    return assertChartResult(await file.json());
  } catch (error) {
    if (error instanceof InterpretError) throw error;
    throw new InterpretError("INVALID_JSON", `Chart file is not valid JSON: ${chartPath}`);
  }
}

function padTime(time: string): string {
  return /^\d{2}:\d{2}$/.test(time) ? `${time}:00` : time;
}

function parseGender(value: string | undefined, flag: string): "male" | "female" | undefined {
  if (!value) return undefined;
  if (value === "male" || value === "female") return value;
  throw new InterpretError("CLI", `${flag} must be male or female`);
}

function birthFromArgs(args: CliArgs): BirthInput | undefined {
  if (!args.date || !args.time || !args.timezone || !args.lat || !args.lon) return undefined;
  return {
    date_of_birth: args.date,
    time_of_birth: padTime(args.time),
    timezone: args.timezone,
    latitude: Number(args.lat),
    longitude: Number(args.lon),
  };
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }

  let product: ProductId;
  try {
    product = resolveProduct(args.product ?? "kundli");
  } catch {
    throw new InterpretError("CLI", `Unknown product ${args.product}`);
  }

  const request: ProductRequest = { product };
  if (args.chart) request.chart = await readChart(args.chart);
  else if (productNeedsChart(product)) {
    const birth = birthFromArgs(args);
    if (!birth) throw new InterpretError("CLI", "Provide --chart or birth flags --date --time --timezone --lat --lon");
    request.chart = calculateChart({ birth });
  }

  if (args.partner) request.partner = await readChart(args.partner);
  if (args.question) request.question = args.question;
  if (args.year) request.year = Number(args.year);
  if (args.period) request.period = args.period as HoroscopePeriod;
  if (args.examAt) request.exam_at = args.examAt;
  if (args.date) request.date = args.date;
  if (args.timezone) request.timezone = args.timezone;
  if (args.lat) request.latitude = Number(args.lat);
  if (args.lon) request.longitude = Number(args.lon);
  const gender = parseGender(args.gender, "--gender");
  const partnerGender = parseGender(args.partnerGender, "--partner-gender");
  if (gender) request.gender = gender;
  if (partnerGender) request.partner_gender = partnerGender;
  if (args.chart && args.date && args.timezone) {
    request.evaluation_utc = resolveLocalDateTime(args.date, padTime(args.time ?? "12:00:00"), args.timezone)
      .utc_datetime;
  }
  if (product === "horoscope" && (args.product === "horoscope_2027" || args.year === "2027")) {
    request.period = "yearly";
    request.year = 2027;
  }

  const payload = buildProductPayload(request);
  const payloadJson = serializeProductPayload(payload);
  const prompt = await loadInsightPrompt(product);

  if (args.dryRun) {
    const dryPath = resolveOutputPath(
      args.out,
      defaultReportFileName(payload, new Date().toISOString()).replace(/\.json$/, ".payload.json"),
    );
    await mkdir(dirname(dryPath), { recursive: true });
    await Bun.write(dryPath, `${payloadJson}\n`);
    process.stderr.write(`Wrote ${dryPath}\n`);
    process.stderr.write(`Prompt ${prompt.id}@${prompt.version}; payload ${payload.payload_version}\n`);
    if (args.stdout) process.stdout.write(`${payloadJson}\n`);
    return;
  }

  const models = resolveModelConfig();
  const messages = [
    { role: "system" as const, content: prompt.text },
    { role: "user" as const, content: buildUserMessage(product, payloadJson) },
  ];

  let completion = await completeInsightJson(messages, models);
  let report;
  try {
    report = parseInsightJson(completion.content, product);
  } catch {
    completion = await completeInsightJson(messages, models);
    report = parseInsightJson(completion.content, product);
  }

  if (insightLooksLikeChartDump(report)) {
    throw new InterpretError("CHART_DUMP", "Model restated raw chart fields instead of insights");
  }

  const generatedAt = new Date().toISOString();
  const meta = buildReportMeta(payload, completion, generatedAt);
  const document = renderInsightDocument(report, meta);
  const outputPath = resolveOutputPath(args.out, defaultReportFileName(payload, generatedAt));

  await mkdir(dirname(outputPath), { recursive: true });
  await Bun.write(outputPath, document);
  await Bun.write(outputPath.replace(/\.json$/, ".meta.json"), `${JSON.stringify(meta, null, 2)}\n`);

  process.stderr.write(`Wrote ${outputPath}\n`);
  process.stderr.write(`Served model ${meta.served_model}\n`);
  if (args.stdout) process.stdout.write(document);
}

try {
  await main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

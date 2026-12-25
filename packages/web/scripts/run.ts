import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveApiBase, resolveProxyTarget, type WebCommand } from "../src/backend.ts";

const COMMANDS = new Set<WebCommand>(["dev", "build", "preview"]);
const webRoot = fileURLToPath(new URL("..", import.meta.url));

function viteBinary(): string {
  const candidates = [
    join(webRoot, "node_modules", ".bin", "vite"),
    join(webRoot, "..", "..", "node_modules", ".bin", "vite"),
  ];
  return candidates.find((candidate) => existsSync(candidate)) ?? Bun.which("vite") ?? "vite";
}

function isProdFlag(arg: string): boolean {
  return arg === "--prod" || arg === "prod";
}

function parseArgs(argv: string[]): { command: WebCommand; prod: boolean; passthrough: string[] } {
  const prod = argv.some(isProdFlag);
  const rest = argv.filter((arg) => !isProdFlag(arg));
  const command = rest[0];
  if (!command || !COMMANDS.has(command as WebCommand)) {
    throw new Error("Usage: bun scripts/run.ts <dev|build|preview> [--prod|prod]");
  }
  return {
    command: command as WebCommand,
    prod,
    passthrough: rest.slice(1),
  };
}

const { command, prod, passthrough } = parseArgs(process.argv.slice(2));
const viteArgs = command === "dev" ? passthrough : [command, ...passthrough];
const viteBin = viteBinary();
const proxyTarget = resolveProxyTarget(prod);

console.error(`API proxy: ${proxyTarget}`);

const child = Bun.spawn([viteBin, ...viteArgs], {
  cwd: webRoot,
  env: {
    ...process.env,
    WEB_PROXY_TARGET: proxyTarget,
    VITE_API_BASE: resolveApiBase(command, prod),
  },
  stdin: "inherit",
  stdout: "inherit",
  stderr: "inherit",
});

process.exit(await child.exited);

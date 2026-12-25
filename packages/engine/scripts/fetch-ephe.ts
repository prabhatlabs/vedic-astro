import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const EPHE_DIR = join(import.meta.dir, "..", "ephe");
const FILES = ["sepl_18.se1", "semo_18.se1"] as const;
const BASE_URL = "https://raw.githubusercontent.com/aloistr/swisseph/master/ephe";

await mkdir(EPHE_DIR, { recursive: true });

for (const file of FILES) {
  const url = `${BASE_URL}/${file}`;
  const dest = join(EPHE_DIR, file);
  const existing = Bun.file(dest);
  if (await existing.exists()) {
    console.error(`present ${file}`);
    continue;
  }

  console.error(`fetching ${url}`);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download ${file}: ${response.status} ${response.statusText}`);
  }

  await Bun.write(dest, response);
  console.error(`wrote ${dest}`);
}

import { InterpretError } from "./errors.ts";
import { PRODUCT_FOCUS, type ProductId } from "./products.ts";
import { PROMPT_ID, PROMPT_VERSION } from "./versions.ts";

export type LoadedPrompt = {
  id: typeof PROMPT_ID;
  version: typeof PROMPT_VERSION;
  text: string;
};

export async function loadInsightPrompt(product: ProductId): Promise<LoadedPrompt> {
  const path = new URL("../prompts/shared-parashari.v2.md", import.meta.url);
  const file = Bun.file(path);
  if (!(await file.exists())) {
    throw new InterpretError("PROMPT_MISSING", `Missing system prompt at ${path.pathname}`);
  }

  const shared = (await file.text()).trim();
  if (!shared) {
    throw new InterpretError("PROMPT_EMPTY", "System prompt is empty");
  }

  return {
    id: PROMPT_ID,
    version: PROMPT_VERSION,
    text: `${shared}\n\n## Product focus\n\nProduct: \`${product}\`\n\n${PRODUCT_FOCUS[product]}\n`,
  };
}

export function buildUserMessage(product: ProductId, payloadJson: string): string {
  return [
    `Produce the ${product} insight JSON for the calculated facts below.`,
    "Use only these calculated facts. Do not recalculate the chart.",
    "Return JSON only. Do not restate the raw chart tables.",
    "",
    payloadJson,
  ].join("\n");
}

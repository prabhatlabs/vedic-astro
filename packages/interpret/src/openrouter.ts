import { InterpretError } from "./errors.ts";
import {
  DEFAULT_FALLBACK_MODEL,
  DEFAULT_PRIMARY_MODEL,
  OPENROUTER_CHAT_URL,
} from "./versions.ts";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type OpenRouterConfig = {
  apiKey: string;
  primaryModel: string;
  fallbackModel: string;
  fetchImpl?: (input: string | URL | Request, init?: RequestInit) => Promise<Response>;
  timeoutMs?: number;
};

export type OpenRouterResult = {
  content: string;
  model: string;
  requestedModels: string[];
  usage: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  } | null;
  rawId: string | null;
};

type ChatCompletionResponse = {
  id?: string;
  model?: string;
  choices?: Array<{
    finish_reason?: string;
    message?: {
      content?: unknown;
      reasoning?: unknown;
    };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
  error?: {
    message?: string;
    code?: string | number;
  };
};

export function resolveModelConfig(env: Record<string, string | undefined> = process.env): {
  apiKey: string;
  primaryModel: string;
  fallbackModel: string;
} {
  const apiKey = env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new InterpretError("MISSING_API_KEY", "OPENROUTER_API_KEY is required");
  }

  return {
    apiKey,
    primaryModel: env.LLM_MODEL?.trim() || DEFAULT_PRIMARY_MODEL,
    fallbackModel: env.LLM_FALLBACK_MODEL?.trim() || DEFAULT_FALLBACK_MODEL,
  };
}

function extractText(content: unknown): string {
  if (typeof content === "string") return content.trim();
  if (!Array.isArray(content)) return "";

  return content
    .map((part) => {
      if (typeof part === "string") return part;
      if (part && typeof part === "object" && "text" in part && typeof part.text === "string") {
        return part.text;
      }
      return "";
    })
    .join("")
    .trim();
}

export async function completeInsightJson(
  messages: ChatMessage[],
  config: OpenRouterConfig,
): Promise<OpenRouterResult> {
  const requestedModels = [config.primaryModel, config.fallbackModel];
  const fetchImpl = config.fetchImpl ?? fetch;
  const timeoutMs = config.timeoutMs ?? 180_000;

  const response = await fetchImpl(OPENROUTER_CHAT_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://github.com/prabhatlabs/vedic-astro",
      "X-Title": "vedic-astro",
    },
    body: JSON.stringify({
      models: requestedModels,
      messages,
      temperature: 0.2,
      max_tokens: 16_000,
      response_format: { type: "json_object" },
      reasoning: {
        effort: "low",
        exclude: true,
      },
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  let data: ChatCompletionResponse;
  try {
    data = (await response.json()) as ChatCompletionResponse;
  } catch {
    throw new InterpretError("OPENROUTER_INVALID_JSON", "OpenRouter returned a non-JSON response");
  }

  if (!response.ok || data.error) {
    const detail = data.error?.message ?? `HTTP ${response.status}`;
    throw new InterpretError("OPENROUTER_ERROR", `OpenRouter request failed: ${detail}`);
  }

  const choice = data.choices?.[0];
  const content = extractText(choice?.message?.content);
  if (!content) {
    const reason = choice?.finish_reason ? ` (finish_reason=${choice.finish_reason})` : "";
    throw new InterpretError("EMPTY_COMPLETION", `OpenRouter returned an empty report${reason}`);
  }

  return {
    content,
    model: data.model ?? config.primaryModel,
    requestedModels,
    usage: data.usage ?? null,
    rawId: data.id ?? null,
  };
}

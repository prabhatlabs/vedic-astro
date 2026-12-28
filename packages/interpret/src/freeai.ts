import { InterpretError } from "./errors.ts";
import {
  DEFAULT_FALLBACK_MODEL,
  DEFAULT_PRIMARY_MODEL,
  FREEAI_CHAT_URL,
} from "./versions.ts";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type FreeAIConfig = {
  apiKey: string;
  primaryModel: string;
  fallbackModel: string;
  fetchImpl?: (input: string | URL | Request, init?: RequestInit) => Promise<Response>;
  timeoutMs?: number;
};

export type FreeAIResult = {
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
  const apiKey = env.FREEAI_API_KEY?.trim();
  if (!apiKey) {
    throw new InterpretError("MISSING_API_KEY", "FREEAI_API_KEY is required");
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

async function completeWithModel(
  messages: ChatMessage[],
  config: FreeAIConfig,
  model: string,
  requestedModels: string[],
): Promise<FreeAIResult> {
  const fetchImpl = config.fetchImpl ?? fetch;
  const timeoutMs = config.timeoutMs ?? 180_000;

  const response = await fetchImpl(FREEAI_CHAT_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.2,
      max_tokens: 16_000,
      response_format: { type: "json_object" },
      reasoning: { enabled: false },
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  let data: ChatCompletionResponse;
  try {
    data = (await response.json()) as ChatCompletionResponse;
  } catch {
    throw new InterpretError("FREEAI_INVALID_JSON", "FreeAI returned a non-JSON response");
  }

  if (!response.ok || data.error) {
    const detail = data.error?.message ?? `HTTP ${response.status}`;
    throw new InterpretError("FREEAI_ERROR", `FreeAI request failed: ${detail}`);
  }

  const choice = data.choices?.[0];
  const content = extractText(choice?.message?.content);
  if (!content) {
    const reason = choice?.finish_reason ? ` (finish_reason=${choice.finish_reason})` : "";
    throw new InterpretError("EMPTY_COMPLETION", `FreeAI returned an empty report${reason}`);
  }

  return {
    content,
    model: data.model ?? model,
    requestedModels,
    usage: data.usage ?? null,
    rawId: data.id ?? null,
  };
}

export async function completeInsightJson(
  messages: ChatMessage[],
  config: FreeAIConfig,
): Promise<FreeAIResult> {
  const requestedModels = [config.primaryModel, config.fallbackModel];
  const models = [...new Set(requestedModels)];

  let lastError: unknown;
  for (const model of models) {
    try {
      return await completeWithModel(messages, config, model, requestedModels);
    } catch (error) {
      if (!(error instanceof InterpretError)) throw error;
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("FreeAI request failed");
}

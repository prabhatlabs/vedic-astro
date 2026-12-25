import { describe, expect, test } from "bun:test";
import { completeInsightJson } from "../src/openrouter.ts";
import { DEFAULT_FALLBACK_MODEL, DEFAULT_PRIMARY_MODEL } from "../src/versions.ts";

describe("OpenRouter client", () => {
  test("sends DeepSeek then GLM and records the served model", async () => {
    let captured: { url: string; body: Record<string, unknown> } | undefined;

    const fetchImpl = async (input: string | URL | Request, init?: RequestInit) => {
      captured = {
        url: String(input),
        body: JSON.parse(String(init?.body)) as Record<string, unknown>,
      };
      return new Response(
        JSON.stringify({
          id: "gen-1",
          model: DEFAULT_FALLBACK_MODEL,
          choices: [{ message: { content: "{\"title\":\"Career reading\"}" } }],
          usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };

    const result = await completeInsightJson(
      [
        { role: "system", content: "system" },
        { role: "user", content: "user" },
      ],
      {
        apiKey: "test-key",
        primaryModel: DEFAULT_PRIMARY_MODEL,
        fallbackModel: DEFAULT_FALLBACK_MODEL,
        fetchImpl,
      },
    );

    expect(captured?.url).toBe("https://openrouter.ai/api/v1/chat/completions");
    expect(captured?.body.models).toEqual([DEFAULT_PRIMARY_MODEL, DEFAULT_FALLBACK_MODEL]);
    expect(captured?.body.max_tokens).toBe(16000);
    expect(captured?.body.response_format).toEqual({ type: "json_object" });
    expect(result.model).toBe(DEFAULT_FALLBACK_MODEL);
    expect(result.content).toContain("Career reading");
  });
});

import { describe, expect, test } from "bun:test";
import { completeInsightJson } from "../src/freeai.ts";
import { DEFAULT_FALLBACK_MODEL, DEFAULT_PRIMARY_MODEL } from "../src/versions.ts";

describe("FreeAI client", () => {
  test("sends the primary model and records the served model", async () => {
    let captured: { url: string; headers: Headers; body: Record<string, unknown> } | undefined;

    const fetchImpl = async (input: string | URL | Request, init?: RequestInit) => {
      captured = {
        url: String(input),
        headers: new Headers(init?.headers),
        body: JSON.parse(String(init?.body)) as Record<string, unknown>,
      };
      return new Response(
        JSON.stringify({
          id: "chatcmpl-1",
          model: "nemotron-3.5-lightning-free",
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

    expect(captured?.url).toBe("https://www.freeai.com/api/v1/chat/completions");
    expect(captured?.headers.get("Authorization")).toBe("Bearer test-key");
    expect(captured?.body.model).toBe(DEFAULT_PRIMARY_MODEL);
    expect(captured?.body.models).toBeUndefined();
    expect(captured?.body.max_tokens).toBe(16000);
    expect(captured?.body.response_format).toEqual({ type: "json_object" });
    expect(captured?.body.reasoning).toEqual({ enabled: false });
    expect(result.model).toBe("nemotron-3.5-lightning-free");
    expect(result.requestedModels).toEqual([DEFAULT_PRIMARY_MODEL, DEFAULT_FALLBACK_MODEL]);
    expect(result.rawId).toBe("chatcmpl-1");
    expect(result.content).toContain("Career reading");
  });

  test("falls back to the next model when the primary request fails", async () => {
    const models: string[] = [];

    const fetchImpl = async (_input: string | URL | Request, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as { model: string };
      models.push(body.model);
      if (body.model === DEFAULT_PRIMARY_MODEL) {
        return new Response(JSON.stringify({ error: { message: "busy" } }), {
          status: 503,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(
        JSON.stringify({
          id: "chatcmpl-2",
          model: DEFAULT_FALLBACK_MODEL,
          choices: [{ message: { content: "{\"title\":\"Fallback\"}" } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };

    const result = await completeInsightJson([{ role: "user", content: "user" }], {
      apiKey: "test-key",
      primaryModel: DEFAULT_PRIMARY_MODEL,
      fallbackModel: DEFAULT_FALLBACK_MODEL,
      fetchImpl,
    });

    expect(models).toEqual([DEFAULT_PRIMARY_MODEL, DEFAULT_FALLBACK_MODEL]);
    expect(result.model).toBe(DEFAULT_FALLBACK_MODEL);
  });
});

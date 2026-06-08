import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OpenRouterClient } from "../src/openrouter-client.js";
import {
  OpenRouterAuthError,
  OpenRouterError,
  OpenRouterRateLimitError,
  OpenRouterTimeoutError,
} from "../src/errors.js";

const API_KEY = "sk-or-v1-secretKey1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const BASE_URL = "https://openrouter.ai/api/v1";

const CONFIG = {
  apiKey: API_KEY,
  baseUrl: BASE_URL,
  title: "AgentiLab",
  timeoutMs: 50,
  maxRetries: 2,
} as const;

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const CHAT_RESPONSE = {
  id: "gen-123",
  model: "openai/gpt-4o-mini",
  choices: [
    {
      message: { role: "assistant", content: "Hello there!" },
      finish_reason: "stop",
    },
  ],
  usage: { prompt_tokens: 5, completion_tokens: 3, total_tokens: 8 },
};

describe("OpenRouterClient", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("parses a successful chat completion (choices + usage)", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, CHAT_RESPONSE));

    const client = new OpenRouterClient(CONFIG);
    const result = (await client.chat({
      model: "openai/gpt-4o-mini",
      messages: [{ role: "user", content: "hi" }],
    })) as typeof CHAT_RESPONSE;

    expect(result.id).toBe("gen-123");
    expect(result.choices[0]?.message.content).toBe("Hello there!");
    expect(result.usage.total_tokens).toBe(8);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("sends a POST with a JSON body, a Bearer header, and an X-Title header", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, CHAT_RESPONSE));

    const client = new OpenRouterClient({ ...CONFIG, referer: "https://example.com" });
    await client.chat({
      model: "openai/gpt-4o-mini",
      messages: [{ role: "user", content: "hi" }],
    });

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit | undefined;
    expect(init?.method).toBe("POST");

    const headers = init?.headers as Record<string, string>;
    expect(headers.Authorization).toBe(`Bearer ${API_KEY}`);
    expect(headers["Content-Type"]).toBe("application/json");
    expect(headers["X-Title"]).toBe("AgentiLab");
    expect(headers["HTTP-Referer"]).toBe("https://example.com");

    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    expect(body.model).toBe("openai/gpt-4o-mini");
  });

  it("maps HTTP 401 to OpenRouterAuthError and never leaks the sk-or- key", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(401, {
        error: {
          message: `Missing Authentication header for key ${API_KEY}`,
          code: 401,
        },
      }),
    );

    const client = new OpenRouterClient(CONFIG);
    let captured: unknown;
    try {
      await client.chat({
        model: "openai/gpt-4o-mini",
        messages: [{ role: "user", content: "hi" }],
      });
    } catch (err) {
      captured = err;
    }

    expect(captured).toBeInstanceOf(OpenRouterAuthError);
    // The thrown error (and its serialized form) must never contain the key.
    const serialized = JSON.stringify({
      message: (captured as Error).message,
      stack: (captured as Error).stack,
      err: captured,
      details: (captured as OpenRouterError).details,
    });
    expect(serialized).not.toContain(API_KEY);
  });

  it("treats a 200 body carrying an `error` object as a provider error", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        error: { message: "Provider returned error" },
      }),
    );

    const client = new OpenRouterClient({ ...CONFIG, maxRetries: 0 });
    await expect(
      client.chat({
        model: "openai/gpt-4o-mini",
        messages: [{ role: "user", content: "hi" }],
      }),
    ).rejects.toBeInstanceOf(OpenRouterError);
  });

  it("retries HTTP 429 and throws OpenRouterRateLimitError after maxRetries", async () => {
    const rateLimited = () =>
      jsonResponse(429, {
        error: { message: "Rate limit exceeded", code: 429 },
      });
    // maxRetries = 2 → initial attempt + 2 retries = 3 total calls.
    fetchMock
      .mockResolvedValueOnce(rateLimited())
      .mockResolvedValueOnce(rateLimited())
      .mockResolvedValueOnce(rateLimited());

    const client = new OpenRouterClient(CONFIG);
    await expect(
      client.chat({
        model: "openai/gpt-4o-mini",
        messages: [{ role: "user", content: "hi" }],
      }),
    ).rejects.toBeInstanceOf(OpenRouterRateLimitError);
    expect(fetchMock).toHaveBeenCalledTimes(CONFIG.maxRetries + 1);
  });

  it("throws OpenRouterTimeoutError when the request aborts", async () => {
    fetchMock.mockImplementation((_url: string, init: RequestInit) => {
      return new Promise((_resolve, reject) => {
        const signal = init?.signal;
        if (signal) {
          signal.addEventListener("abort", () => {
            const err = new Error("aborted");
            err.name = "AbortError";
            reject(err);
          });
        }
      });
    });

    const client = new OpenRouterClient({ ...CONFIG, maxRetries: 0 });
    await expect(
      client.chat({
        model: "openai/gpt-4o-mini",
        messages: [{ role: "user", content: "hi" }],
      }),
    ).rejects.toBeInstanceOf(OpenRouterTimeoutError);
  });

  it("lists models via GET (no body)", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, {
        data: [
          {
            id: "openai/gpt-4o-mini",
            name: "OpenAI: GPT-4o-mini",
            context_length: 128000,
            pricing: { prompt: "0.00000015", completion: "0.0000006" },
          },
        ],
      }),
    );

    const client = new OpenRouterClient(CONFIG);
    await client.models();

    const init = fetchMock.mock.calls[0]?.[1] as RequestInit | undefined;
    expect(init?.method).toBe("GET");
    expect(init?.body).toBeUndefined();
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(`${BASE_URL}/models`);
  });
});

import { describe, expect, it, vi } from "vitest";

import {
  handleChat,
  handleModels,
  handleModelEndpoints,
  handleKey,
  handleCredits,
  handleRequest,
} from "../src/tools.js";
import type { OpenRouterClient } from "../src/openrouter-client.js";

const API_KEY = "sk-or-v1-secretKey1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const CHAT_RESPONSE = {
  id: "gen-1",
  model: "openai/gpt-4o-mini",
  choices: [
    { message: { role: "assistant", content: "Hi!" }, finish_reason: "stop" },
  ],
  usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 },
};

const MODELS_RESPONSE = {
  data: [
    {
      id: "openai/gpt-4o-mini",
      name: "OpenAI: GPT-4o-mini",
      context_length: 128000,
    },
  ],
};

const ENDPOINTS_RESPONSE = {
  data: { id: "openai/gpt-4o-mini", endpoints: [{ provider_name: "OpenAI" }] },
};

const KEY_RESPONSE = {
  data: { label: "my-key", usage: 0.12, limit: null, is_free_tier: false },
};

const CREDITS_RESPONSE = {
  data: { total_credits: 10, total_usage: 2.5 },
};

function mockClient(overrides: Partial<OpenRouterClient> = {}): OpenRouterClient {
  return {
    chat: vi.fn().mockResolvedValue(CHAT_RESPONSE),
    models: vi.fn().mockResolvedValue(MODELS_RESPONSE),
    modelEndpoints: vi.fn().mockResolvedValue(ENDPOINTS_RESPONSE),
    key: vi.fn().mockResolvedValue(KEY_RESPONSE),
    credits: vi.fn().mockResolvedValue(CREDITS_RESPONSE),
    requestEndpoint: vi.fn().mockResolvedValue({ data: { total_cost: 0.0001 } }),
    ...overrides,
  } as unknown as OpenRouterClient;
}

describe("handleChat", () => {
  it("returns MCP text content on success", async () => {
    const client = mockClient();
    const result = await handleChat(client, {
      model: "openai/gpt-4o-mini",
      messages: [{ role: "user", content: "hi" }],
    });

    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.type).toBe("text");
    expect(result.content[0]?.text).toContain("Hi!");
    expect(client.chat).toHaveBeenCalledWith(
      expect.objectContaining({ model: "openai/gpt-4o-mini" }),
    );
  });

  it("surfaces a validation error (isError true) for missing messages and does not call the client", async () => {
    const client = mockClient();
    const result = await handleChat(client, {} as never);

    expect(result.isError).toBe(true);
    expect(result.content[0]?.type).toBe("text");
    expect(client.chat).not.toHaveBeenCalled();
  });

  it("never includes the API key in tool output", async () => {
    const client = mockClient({
      chat: vi
        .fn()
        .mockRejectedValue(
          new Error(`boom with Authorization: Bearer ${API_KEY}`),
        ) as never,
    });

    const result = await handleChat(client, {
      model: "openai/gpt-4o-mini",
      messages: [{ role: "user", content: "hi" }],
    });
    const serialized = JSON.stringify(result);
    expect(serialized).not.toContain(API_KEY);
  });
});

describe("handleModels", () => {
  it("returns the model catalog", async () => {
    const client = mockClient();
    const result = await handleModels(client, {});

    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("openai/gpt-4o-mini");
    expect(client.models).toHaveBeenCalledTimes(1);
  });
});

describe("handleModelEndpoints", () => {
  it("returns endpoints for a valid author/slug", async () => {
    const client = mockClient();
    const result = await handleModelEndpoints(client, {
      author: "openai",
      slug: "gpt-4o-mini",
    });

    expect(result.isError).toBeFalsy();
    expect(client.modelEndpoints).toHaveBeenCalledWith("openai", "gpt-4o-mini");
  });

  it("surfaces a validation error for a missing slug and does not call the client", async () => {
    const client = mockClient();
    const result = await handleModelEndpoints(client, {
      author: "openai",
    } as never);

    expect(result.isError).toBe(true);
    expect(client.modelEndpoints).not.toHaveBeenCalled();
  });
});

describe("handleKey", () => {
  it("returns key info", async () => {
    const client = mockClient();
    const result = await handleKey(client, {});

    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("my-key");
    expect(client.key).toHaveBeenCalledTimes(1);
  });
});

describe("handleCredits", () => {
  it("returns credit balance", async () => {
    const client = mockClient();
    const result = await handleCredits(client, {});

    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("total_credits");
    expect(client.credits).toHaveBeenCalledTimes(1);
  });
});

describe("handleRequest", () => {
  it("forwards method, path, and body to the client", async () => {
    const client = mockClient();
    const result = await handleRequest(client, {
      method: "GET",
      path: "/generation?id=gen-abc",
    });

    expect(result.isError).toBeFalsy();
    expect(client.requestEndpoint).toHaveBeenCalledWith(
      expect.objectContaining({ method: "GET", path: "/generation?id=gen-abc" }),
    );
  });

  it("surfaces a validation error for a path without a leading slash", async () => {
    const client = mockClient();
    const result = await handleRequest(client, { path: "generation" } as never);

    expect(result.isError).toBe(true);
    expect(client.requestEndpoint).not.toHaveBeenCalled();
  });
});

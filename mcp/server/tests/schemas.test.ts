import { describe, expect, it } from "vitest";

import { chatInputSchema } from "../src/schemas/chat.schema.js";
import { modelsInputSchema } from "../src/schemas/models.schema.js";
import { modelEndpointsInputSchema } from "../src/schemas/model-endpoints.schema.js";
import { keyInputSchema } from "../src/schemas/key.schema.js";
import { creditsInputSchema } from "../src/schemas/credits.schema.js";
import { requestInputSchema } from "../src/schemas/request.schema.js";

describe("chatInputSchema", () => {
  it("defaults model to openai/gpt-4o-mini and max_tokens to 512", () => {
    const parsed = chatInputSchema.parse({
      messages: [{ role: "user", content: "hi" }],
    });
    expect(parsed.model).toBe("openai/gpt-4o-mini");
    expect(parsed.max_tokens).toBe(512);
  });

  it("requires at least one message", () => {
    expect(chatInputSchema.safeParse({}).success).toBe(false);
    expect(chatInputSchema.safeParse({ messages: [] }).success).toBe(false);
  });

  it("rejects an invalid role", () => {
    expect(
      chatInputSchema.safeParse({
        messages: [{ role: "robot", content: "hi" }],
      }).success,
    ).toBe(false);
  });

  it("accepts a fallback models list and passes through extra fields", () => {
    const parsed = chatInputSchema.parse({
      messages: [{ role: "user", content: "hi" }],
      models: ["anthropic/claude-sonnet-4-6", "openai/gpt-4o-mini"],
      seed: 42,
    });
    expect(parsed.models).toEqual([
      "anthropic/claude-sonnet-4-6",
      "openai/gpt-4o-mini",
    ]);
    expect((parsed as Record<string, unknown>).seed).toBe(42);
  });
});

describe("modelsInputSchema / keyInputSchema / creditsInputSchema", () => {
  it("accept an empty object", () => {
    expect(modelsInputSchema.safeParse({}).success).toBe(true);
    expect(keyInputSchema.safeParse({}).success).toBe(true);
    expect(creditsInputSchema.safeParse({}).success).toBe(true);
  });
});

describe("modelEndpointsInputSchema", () => {
  it("accepts a valid author/slug", () => {
    const parsed = modelEndpointsInputSchema.parse({
      author: "openai",
      slug: "gpt-4o-mini",
    });
    expect(parsed.author).toBe("openai");
    expect(parsed.slug).toBe("gpt-4o-mini");
  });

  it("rejects an author with a slash", () => {
    expect(
      modelEndpointsInputSchema.safeParse({ author: "open/ai", slug: "x" })
        .success,
    ).toBe(false);
  });

  it("fails when slug is missing", () => {
    expect(
      modelEndpointsInputSchema.safeParse({ author: "openai" }).success,
    ).toBe(false);
  });
});

describe("requestInputSchema", () => {
  it("defaults method to GET", () => {
    const parsed = requestInputSchema.parse({ path: "/generation?id=gen-1" });
    expect(parsed.method).toBe("GET");
  });

  it("requires the path to start with '/'", () => {
    expect(requestInputSchema.safeParse({ path: "generation" }).success).toBe(
      false,
    );
  });

  it("accepts a query string", () => {
    expect(
      requestInputSchema.safeParse({ path: "/generation?id=gen-abc" }).success,
    ).toBe(true);
  });

  it("fails when path is missing", () => {
    expect(requestInputSchema.safeParse({}).success).toBe(false);
  });
});

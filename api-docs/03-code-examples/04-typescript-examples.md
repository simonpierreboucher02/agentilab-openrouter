# TypeScript Examples

Typed usage with the OpenAI SDK against OpenRouter.

Install:

```bash
npm install openai
npm install -D typescript @types/node
export OPENROUTER_API_KEY="sk-or-v1-..."
```

## Typed client wrapper

```typescript
import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

const apiKey = process.env.OPENROUTER_API_KEY;
if (!apiKey) throw new Error("OPENROUTER_API_KEY is not set");

export const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey,
  defaultHeaders: {
    "HTTP-Referer": "https://agentilab.example",
    "X-Title": "AgentiLab",
  },
});

export async function chat(
  messages: ChatCompletionMessageParam[],
  model = "openai/gpt-4o-mini",
  maxTokens = 256,
): Promise<string> {
  const resp = await client.chat.completions.create({
    model,
    messages,
    max_tokens: maxTokens,
  });
  if ((resp as unknown as { error?: { message: string } }).error) {
    throw new Error((resp as unknown as { error: { message: string } }).error.message);
  }
  return resp.choices[0]?.message?.content ?? "";
}

const out = await chat([{ role: "user", content: "Hello in TypeScript" }]);
console.log(out);
```

## OpenRouter extension fields (typed)

```typescript
interface OpenRouterExtras {
  models?: string[];
  provider?: {
    order?: string[];
    sort?: "price" | "throughput" | "latency";
    allow_fallbacks?: boolean;
    only?: string[];
    ignore?: string[];
  };
  transforms?: string[];
  route?: string;
}

export async function chatWithRouting(
  messages: ChatCompletionMessageParam[],
  extras: OpenRouterExtras,
  model = "openai/gpt-4o-mini",
): Promise<string> {
  const resp = await client.chat.completions.create({
    model,
    messages,
    max_tokens: 256,
    ...extras,
  } as never);
  return resp.choices[0]?.message?.content ?? "";
}

await chatWithRouting(
  [{ role: "user", content: "Hi" }],
  { models: ["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6"],
    provider: { sort: "price", allow_fallbacks: true } },
);
```

## Typed models response

```typescript
interface ModelPricing {
  prompt: string;
  completion: string;
  request?: string;
  image?: string;
}
interface ModelEntry {
  id: string;
  name: string;
  context_length: number;
  pricing: ModelPricing;
}

export async function listModels(): Promise<ModelEntry[]> {
  const res = await fetch("https://openrouter.ai/api/v1/models", {
    headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` },
  });
  const json = (await res.json()) as { data: ModelEntry[] };
  return json.data;
}

const models = await listModels();
const cheapest = models.sort(
  (a, b) =>
    Number(a.pricing.prompt) + Number(a.pricing.completion) -
    (Number(b.pricing.prompt) + Number(b.pricing.completion)),
)[0];
console.log("cheapest:", cheapest.id);
```

## Streaming (typed)

```typescript
const stream = await client.chat.completions.create({
  model: "openai/gpt-4o-mini",
  messages: [{ role: "user", content: "Stream this." }],
  stream: true,
});
for await (const chunk of stream) {
  const delta = chunk.choices[0]?.delta?.content;
  if (delta) process.stdout.write(delta);
}
```

Run with `tsx`: `npx tsx index.ts`.

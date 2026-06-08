# JavaScript Examples

Two approaches: the **OpenAI SDK** pointed at OpenRouter and raw **`fetch`**. Node 18+ has global `fetch`.

Install:

```bash
npm install openai
export OPENROUTER_API_KEY="sk-or-v1-..."
```

## A. OpenAI SDK against OpenRouter

```javascript
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    "HTTP-Referer": "https://agentilab.example",
    "X-Title": "AgentiLab",
  },
});

const resp = await client.chat.completions.create({
  model: "openai/gpt-4o-mini",
  messages: [{ role: "user", content: "Explain RAG in one sentence." }],
  max_tokens: 80,
  temperature: 0.2,
});

console.log(resp.choices[0].message.content);
console.log("usage:", resp.usage);
```

### Streaming

```javascript
const stream = await client.chat.completions.create({
  model: "openai/gpt-4o-mini",
  messages: [{ role: "user", content: "Stream a short poem." }],
  stream: true,
});
for await (const chunk of stream) {
  const piece = chunk.choices[0]?.delta?.content;
  if (piece) process.stdout.write(piece);
}
process.stdout.write("\n");
```

### Fallback + provider routing

The OpenRouter-specific fields go alongside the standard ones; the SDK forwards unknown keys.

```javascript
const resp = await client.chat.completions.create({
  model: "openai/gpt-4o-mini",
  messages: [{ role: "user", content: "Hello" }],
  // @ts-ignore - OpenRouter extensions
  models: ["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6"],
  provider: { sort: "price", allow_fallbacks: true },
});
console.log(resp.choices[0].message.content);
```

## B. Raw fetch (with error-in-200 + retry)

```javascript
const URL = "https://openrouter.ai/api/v1/chat/completions";

async function chat(messages, model = "openai/gpt-4o-mini", maxRetries = 4) {
  const headers = {
    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
    "HTTP-Referer": "https://agentilab.example",
    "X-Title": "AgentiLab",
  };
  const body = JSON.stringify({ model, messages, max_tokens: 256 });

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const r = await fetch(URL, { method: "POST", headers, body });
    if (r.status === 429 || r.status >= 500) {
      await new Promise((res) => setTimeout(res, 2 ** attempt * 1000));
      continue;
    }
    const data = await r.json();
    if (data.error) throw new Error(data.error.message); // error-in-200 too
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return data.choices[0].message.content;
  }
  throw new Error("retries exhausted");
}

console.log(await chat([{ role: "user", content: "Hello from fetch" }]));
```

## C. List models, find cheapest

```javascript
const res = await fetch("https://openrouter.ai/api/v1/models", {
  headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` },
});
const { data } = await res.json();
const cheapest = data.reduce((a, b) =>
  Number(a.pricing.prompt) + Number(a.pricing.completion) <
  Number(b.pricing.prompt) + Number(b.pricing.completion) ? a : b);
console.log("cheapest:", cheapest.id);
```

## D. Check credits

```javascript
const c = await (await fetch("https://openrouter.ai/api/v1/credits", {
  headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}` },
})).json();
console.log("remaining:", c.data.total_credits - c.data.total_usage);
```

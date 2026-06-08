# Node/Express Backend Proxy

A backend proxy keeps your `OPENROUTER_API_KEY` off the client, injects ranking headers, and can stream responses to the browser. **Never put the key in frontend code.**

Install:

```bash
npm install express openai
export OPENROUTER_API_KEY="sk-or-v1-..."
```

## server.js

```javascript
import express from "express";
import OpenAI from "openai";

const app = express();
app.use(express.json());

const apiKey = process.env.OPENROUTER_API_KEY;
if (!apiKey) throw new Error("OPENROUTER_API_KEY is not set");

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey,
  defaultHeaders: {
    "HTTP-Referer": process.env.OPENROUTER_REFERER ?? "https://agentilab.example",
    "X-Title": process.env.OPENROUTER_TITLE ?? "AgentiLab",
  },
});

// Allow-list models the client may request, to control cost.
const ALLOWED = new Set([
  "openai/gpt-4o-mini",
  "anthropic/claude-sonnet-4-6",
  "meta-llama/llama-3.3-70b-instruct:free",
]);

// Non-streaming endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, model = "openai/gpt-4o-mini" } = req.body;
    if (!ALLOWED.has(model)) return res.status(400).json({ error: "model not allowed" });

    const resp = await client.chat.completions.create({
      model,
      messages,
      max_tokens: 512, // cap cost server-side
    });
    if (resp.error) return res.status(502).json({ error: resp.error.message });
    res.json({ content: resp.choices[0].message.content, usage: resp.usage });
  } catch (err) {
    res.status(500).json({ error: String(err.message ?? err) });
  }
});

// Streaming endpoint (SSE to the browser)
app.post("/api/chat/stream", async (req, res) => {
  const { messages, model = "openai/gpt-4o-mini" } = req.body;
  if (!ALLOWED.has(model)) return res.status(400).json({ error: "model not allowed" });

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const stream = await client.chat.completions.create({
      model, messages, max_tokens: 512, stream: true,
    });
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) res.write(`data: ${JSON.stringify({ delta })}\n\n`);
    }
    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: String(err.message ?? err) })}\n\n`);
    res.end();
  }
});

app.listen(3000, () => console.log("proxy on http://localhost:3000"));
```

## Test it

```bash
curl http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hello"}]}'
```

```bash
curl -N http://localhost:3000/api/chat/stream \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Stream please"}]}'
```

## Browser client (consume the stream)

```javascript
const res = await fetch("/api/chat/stream", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ messages: [{ role: "user", content: "Hi" }] }),
});
const reader = res.body.getReader();
const decoder = new TextDecoder();
let buf = "";
while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  buf += decoder.decode(value, { stream: true });
  for (const line of buf.split("\n\n")) {
    if (!line.startsWith("data: ")) continue;
    const payload = line.slice(6);
    if (payload === "[DONE]") continue;
    const obj = JSON.parse(payload);
    if (obj.delta) process.stdout.write?.(obj.delta);
  }
  buf = "";
}
```

## Hardening checklist

- Key only on the server (env var / secrets manager).
- Allow-list models and cap `max_tokens` server-side.
- Add auth and rate limiting per user.
- Set `HTTP-Referer` / `X-Title`.
- Monitor `/credits`; reject requests when balance is low.

See `05-production-patterns/04-security-and-keys.md`.

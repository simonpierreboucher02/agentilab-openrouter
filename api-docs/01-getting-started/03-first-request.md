# Your First Request

This page walks through your first successful call three ways: OpenAI SDK (Python), OpenAI SDK (JS), and raw curl.

## Prerequisites

```bash
export OPENROUTER_API_KEY="sk-or-v1-..."   # never hardcode in source
```

## 1. curl

```bash
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -H "HTTP-Referer: https://agentilab.example" \
  -H "X-Title: AgentiLab" \
  -d '{
    "model": "openai/gpt-4o-mini",
    "messages": [
      {"role": "system", "content": "You are concise."},
      {"role": "user", "content": "What is OpenRouter in one sentence?"}
    ],
    "max_tokens": 80
  }'
```

Response (abridged):

```json
{
  "id": "gen-...",
  "model": "openai/gpt-4o-mini",
  "choices": [
    {"message": {"role": "assistant", "content": "OpenRouter is a unified gateway ..."},
     "finish_reason": "stop"}
  ],
  "usage": {"prompt_tokens": 24, "completion_tokens": 18, "total_tokens": 42}
}
```

## 2. Python (OpenAI SDK)

```python
import os
from openai import OpenAI

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.environ["OPENROUTER_API_KEY"],
)

resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[
        {"role": "system", "content": "You are concise."},
        {"role": "user", "content": "What is OpenRouter in one sentence?"},
    ],
    max_tokens=80,
    extra_headers={"HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"},
)

print(resp.choices[0].message.content)
print("tokens:", resp.usage.total_tokens)
```

Install: `pip install openai`

## 3. JavaScript (OpenAI SDK)

```javascript
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: { "HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab" },
});

const resp = await client.chat.completions.create({
  model: "openai/gpt-4o-mini",
  messages: [
    { role: "system", content: "You are concise." },
    { role: "user", content: "What is OpenRouter in one sentence?" },
  ],
  max_tokens: 80,
});

console.log(resp.choices[0].message.content);
console.log("tokens:", resp.usage.total_tokens);
```

Install: `npm install openai`

## Cost awareness from request one

- Set `max_tokens` to cap output cost.
- Use `openai/gpt-4o-mini` (cheap) for learning, or a `:free` model for zero cost.
- Check `usage.total_tokens` in every response.
- Run `GET /credits` to see your balance (see `05-credits-and-cost.md`).

Next: `04-environment-variables.md`.

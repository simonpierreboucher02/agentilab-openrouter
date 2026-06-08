# Authentication

## Bearer token

Every request to `https://openrouter.ai/api/v1` must include:

```
Authorization: Bearer sk-or-v1-...
Content-Type: application/json
```

## Optional ranking headers

OpenRouter lets you identify your app so it can appear on openrouter.ai leaderboards and analytics:

| Header | Example | Purpose |
|--------|---------|---------|
| `HTTP-Referer` | `https://agentilab.example` | Your app/site URL |
| `X-Title` | `AgentiLab` | Your app's display name |

These are optional but recommended for production apps.

## Examples

### curl

```bash
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -H "HTTP-Referer: https://agentilab.example" \
  -H "X-Title: AgentiLab" \
  -d '{"model":"openai/gpt-4o-mini","messages":[{"role":"user","content":"Hi"}]}'
```

### Python (OpenAI SDK)

```python
import os
from openai import OpenAI

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.environ["OPENROUTER_API_KEY"],
)

resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "Hi"}],
    extra_headers={
        "HTTP-Referer": "https://agentilab.example",
        "X-Title": "AgentiLab",
    },
)
print(resp.choices[0].message.content)
```

### Python (raw requests)

```python
import os, requests

resp = requests.post(
    "https://openrouter.ai/api/v1/chat/completions",
    headers={
        "Authorization": f"Bearer {os.environ['OPENROUTER_API_KEY']}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://agentilab.example",
        "X-Title": "AgentiLab",
    },
    json={"model": "openai/gpt-4o-mini",
          "messages": [{"role": "user", "content": "Hi"}]},
    timeout=60,
)
print(resp.json())
```

### JavaScript (OpenAI SDK)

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
  messages: [{ role: "user", content: "Hi" }],
});
console.log(resp.choices[0].message.content);
```

## Auth failures

| Status | Cause | Fix |
|--------|-------|-----|
| 401 | Missing/invalid/revoked key | Check `OPENROUTER_API_KEY` and key on dashboard |
| 402 | No credits | Add credits or use a `:free` model |

Never hardcode the key. Always read from the environment.

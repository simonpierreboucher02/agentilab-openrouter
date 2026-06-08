# Recipe: Fallback Chain

Guarantee an answer by trying multiple models. Two variants: server-side (`models` array) and client-side (full control).

## Variant A: server-side `models` array (simplest)

```python
import os
from openai import OpenAI

client = OpenAI(base_url="https://openrouter.ai/api/v1",
                api_key=os.environ["OPENROUTER_API_KEY"])

resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "Explain idempotency in one sentence."}],
    max_tokens=120,
    extra_body={"models": [
        "openai/gpt-4o-mini",
        "anthropic/claude-sonnet-4-6",
        "google/gemini-2.0-flash-001",
        "meta-llama/llama-3.3-70b-instruct:free",
    ]},
    extra_headers={"HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"},
)
print("answered by:", resp.model)
print(resp.choices[0].message.content)
```

## Variant B: client-side chain (logging, budgets, custom logic)

```python
import os, time, requests

KEY = os.environ["OPENROUTER_API_KEY"]
URL = "https://openrouter.ai/api/v1/chat/completions"
H = {"Authorization": f"Bearer {KEY}", "Content-Type": "application/json",
     "HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"}

CHAIN = [
    "openai/gpt-4o-mini",
    "anthropic/claude-sonnet-4-6",
    "google/gemini-2.0-flash-001",
    "meta-llama/llama-3.3-70b-instruct:free",
]

def fallback_chat(messages, max_tokens=256):
    log = []
    for model in CHAIN:
        try:
            r = requests.post(URL, headers=H,
                              json={"model": model, "messages": messages, "max_tokens": max_tokens},
                              timeout=60)
        except requests.RequestException as e:
            log.append(f"{model}: network {e}")
            continue

        if r.status_code == 429 or r.status_code >= 500:
            log.append(f"{model}: HTTP {r.status_code}")
            time.sleep(1)
            continue

        data = r.json()
        if isinstance(data, dict) and data.get("error"):
            log.append(f"{model}: {data['error']['message']}")
            continue

        r.raise_for_status()
        return {"model": model, "content": data["choices"][0]["message"]["content"], "log": log}

    raise RuntimeError("all models failed: " + " | ".join(log))

result = fallback_chat([{"role": "user", "content": "Explain idempotency in one sentence."}])
print(result["model"], "->", result["content"])
```

## JavaScript (server-side array)

```javascript
const resp = await client.chat.completions.create({
  model: "openai/gpt-4o-mini",
  messages: [{ role: "user", content: "Explain idempotency in one sentence." }],
  max_tokens: 120,
  models: [
    "openai/gpt-4o-mini",
    "anthropic/claude-sonnet-4-6",
    "google/gemini-2.0-flash-001",
  ],
});
console.log("answered by", resp.model);
console.log(resp.choices[0].message.content);
```

## Tips

- Order the chain from cheapest/fastest to strongest, or vice versa per your priority.
- Include at least one `:free` model as a last resort.
- Treat `No endpoints found` as "skip this model"; treat 429/5xx/`Provider returned error` as "retry then skip".
- Inspect `resp.model` to monitor how often you fall back.

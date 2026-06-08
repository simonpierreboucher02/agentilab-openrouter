# Fallback and Routing for Agents

Resilient agents survive provider outages, model deprecations, and rate limits. OpenRouter gives you two complementary mechanisms plus a client-side pattern.

## 1. Server-side fallback: the `models` array

OpenRouter tries each model in order until one succeeds — in a single request.

```python
import os
from openai import OpenAI

client = OpenAI(base_url="https://openrouter.ai/api/v1",
                api_key=os.environ["OPENROUTER_API_KEY"])

resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "Hello"}],
    extra_body={"models": [
        "openai/gpt-4o-mini",
        "anthropic/claude-sonnet-4-6",
        "meta-llama/llama-3.3-70b-instruct",
    ]},
    extra_headers={"HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"},
)
print(resp.model, "->", resp.choices[0].message.content)
```

`resp.model` tells you which model actually answered.

## 2. Provider-level routing: the `provider` object

For one model served by multiple providers, control order, sort, and fallbacks.

```python
extra_body = {"provider": {"order": ["Together", "DeepInfra"],
                           "allow_fallbacks": True,
                           "sort": "throughput"}}
```

## 3. Client-side fallback chain (defense in depth)

When you want full control (custom logging, per-model budgets), loop yourself and handle error-in-200.

```python
import os, requests, time

KEY = os.environ["OPENROUTER_API_KEY"]
URL = "https://openrouter.ai/api/v1/chat/completions"
H = {"Authorization": f"Bearer {KEY}", "Content-Type": "application/json",
     "HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"}

CHAIN = ["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6",
         "meta-llama/llama-3.3-70b-instruct:free"]

def resilient_chat(messages):
    last_err = None
    for model in CHAIN:
        try:
            r = requests.post(URL, headers=H,
                              json={"model": model, "messages": messages, "max_tokens": 256},
                              timeout=60)
            if r.status_code == 429 or r.status_code >= 500:
                last_err = f"{model}: HTTP {r.status_code}"
                time.sleep(1)
                continue
            data = r.json()
            if isinstance(data, dict) and data.get("error"):
                msg = data["error"]["message"]
                # e.g. "No endpoints found for <model>" -> try next model
                last_err = f"{model}: {msg}"
                continue
            r.raise_for_status()
            return model, data["choices"][0]["message"]["content"]
        except requests.RequestException as e:
            last_err = f"{model}: {e}"
            continue
    raise RuntimeError(f"all models failed; last error: {last_err}")

model, text = resilient_chat([{"role": "user", "content": "Hello"}])
print(f"answered by {model}: {text}")
```

## Choosing a strategy

| Need | Use |
|------|-----|
| Simplest resilience | `models` array |
| Pin/avoid specific providers | `provider` object |
| Per-model logging, budgets, custom logic | Client-side chain |
| Maximum coverage | `models` + `provider` + client retry |

## Decision flow

```mermaid
flowchart TD
    A[Agent request] --> B[Primary model]
    B -- ok --> Z[Return]
    B -- error/No endpoints/429 --> C[Next model in chain]
    C -- ok --> Z
    C -- all fail --> D[Raise + alert]
```

Always handle the OpenRouter error-in-200 messages `No endpoints found` and `Provider returned error` as triggers to advance the chain. See `05-production-patterns/03-fallback-and-reliability.md`.

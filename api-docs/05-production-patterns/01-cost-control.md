# Cost Control

Cost is the most common production surprise with LLM APIs. OpenRouter gives you the tools to control it precisely.

## Levers

| Lever | How | Impact |
|-------|-----|--------|
| Free models | Use `:free` variants | Zero token cost |
| Model tiers | Cheap default, escalate on need | Large savings |
| `max_tokens` | Cap output on every call | Bounds worst case |
| Prompt size | Trim context; use `transforms: ["middle-out"]` | Lower input cost |
| Caching | Cache identical requests | Avoid repeat spend |
| Monitoring | Poll `/credits`, `/generation` | Catch overruns early |

## 1. Model tiers

```python
TIERS = {
    "free":   "meta-llama/llama-3.3-70b-instruct:free",
    "cheap":  "openai/gpt-4o-mini",
    "strong": "anthropic/claude-sonnet-4-6",
}

def pick_model(difficulty: str) -> str:
    return {"low": "free", "medium": "cheap", "high": "strong"}.get(difficulty, "cheap")
```

## 2. Always cap max_tokens

```python
client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=msgs,
    max_tokens=256,   # never leave unbounded
)
```

## 3. Discover the cheapest capable model

```python
import os, requests
KEY = os.environ["OPENROUTER_API_KEY"]
data = requests.get("https://openrouter.ai/api/v1/models",
                    headers={"Authorization": f"Bearer {KEY}"}, timeout=60).json()["data"]

def cheapest_with_context(min_ctx=32000):
    eligible = [m for m in data if m.get("context_length", 0) >= min_ctx]
    return min(eligible, key=lambda m: float(m["pricing"]["prompt"]) + float(m["pricing"]["completion"]))

print(cheapest_with_context()["id"])
```

## 4. Response caching

```python
import hashlib, json

_cache = {}

def cache_key(model, messages):
    return hashlib.sha256(json.dumps([model, messages], sort_keys=True).encode()).hexdigest()

def cached_chat(client, model, messages, **kw):
    k = cache_key(model, messages)
    if k in _cache:
        return _cache[k]
    resp = client.chat.completions.create(model=model, messages=messages, **kw)
    text = resp.choices[0].message.content
    _cache[k] = text
    return text
```

## 5. Budget monitoring

```python
import os, requests
KEY = os.environ["OPENROUTER_API_KEY"]

def remaining_credits():
    d = requests.get("https://openrouter.ai/api/v1/credits",
                     headers={"Authorization": f"Bearer {KEY}"}, timeout=30).json()["data"]
    return d["total_credits"] - d["total_usage"]

def guard(min_balance=1.0):
    if remaining_credits() < min_balance:
        raise RuntimeError("Credit balance below threshold; switch to :free or top up")
```

## 6. Exact per-call cost

After each call, fetch `GET /generation?id={resp.id}` for `total_cost` (see `02-api-reference/05-generation-stats.md`). Sum these to enforce per-task or per-user budgets.

## Checklist

- Default to `openai/gpt-4o-mini` or a `:free` model.
- Cap `max_tokens` everywhere.
- Set a per-key credit `limit` on the dashboard.
- Cache deterministic requests.
- Alert when `/credits` remaining drops below threshold.
- Reconcile spend with `/generation?id=`.

# Recipe: Cheapest-Model Router

Discover models by price from `/models`, pick the cheapest that meets your constraints, then call it. This minimizes spend automatically as the catalog changes.

## Full Python implementation

```python
import os, requests
from openai import OpenAI

KEY = os.environ["OPENROUTER_API_KEY"]
HEADERS = {"Authorization": f"Bearer {KEY}"}

client = OpenAI(base_url="https://openrouter.ai/api/v1", api_key=KEY)

def load_models():
    return requests.get("https://openrouter.ai/api/v1/models",
                        headers=HEADERS, timeout=60).json()["data"]

def combined_price(m):
    return float(m["pricing"]["prompt"]) + float(m["pricing"]["completion"])

def cheapest_model(min_context=8000, allow_free=True, require_text=True):
    models = load_models()
    candidates = []
    for m in models:
        if m.get("context_length", 0) < min_context:
            continue
        if not allow_free and m["id"].endswith(":free"):
            continue
        # crude text-output check
        arch = m.get("architecture", {})
        if require_text and arch.get("modality") and "text" not in arch["modality"]:
            continue
        candidates.append(m)
    return min(candidates, key=combined_price)

def ask_cheapest(question, min_context=8000):
    model = cheapest_model(min_context=min_context)["id"]
    print(f"[routing to {model}]")
    resp = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": question}],
        max_tokens=256,
        extra_headers={"HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"},
    )
    return model, resp.choices[0].message.content

if __name__ == "__main__":
    model, answer = ask_cheapest("Summarize the benefits of an API gateway.")
    print(answer)
```

## Prefer free, fall back to cheapest paid

```python
def ask_free_then_cheap(question):
    free = [m for m in load_models() if m["id"].endswith(":free")]
    chain = ([free[0]["id"]] if free else []) + [cheapest_model(allow_free=False)["id"]]
    resp = client.chat.completions.create(
        model=chain[0],
        messages=[{"role": "user", "content": question}],
        max_tokens=256,
        extra_body={"models": chain},
    )
    return resp.model, resp.choices[0].message.content
```

## Cache the catalog

`/models` rarely changes within a session. Cache it to avoid an extra request per call.

```python
import time
_cache = {"data": None, "ts": 0}

def load_models_cached(ttl=3600):
    now = time.time()
    if _cache["data"] is None or now - _cache["ts"] > ttl:
        _cache["data"] = load_models()
        _cache["ts"] = now
    return _cache["data"]
```

## Caveats

- Cheapest is not always best. Add a quality floor (e.g. exclude models you have not validated).
- Combine with a `models` fallback so a chosen cheap model that is unavailable still resolves.
- Free models have stricter limits; gate them behind retry/fallback.

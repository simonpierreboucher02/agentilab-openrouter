# Fallback and Reliability

Production systems must survive model deprecations, provider outages, and routing errors. OpenRouter offers layered resilience.

## Layers of resilience

```mermaid
flowchart TD
    A[Request] --> B[provider routing within a model]
    B --> C[models fallback across models]
    C --> D[client-side retry + chain]
    D --> E[degrade gracefully / cached answer]
```

## 1. `models` fallback array

```json
{
  "model": "openai/gpt-4o-mini",
  "models": ["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6", "google/gemini-2.0-flash-001"],
  "messages": [{"role": "user", "content": "Hello"}]
}
```

OpenRouter advances through the array on failure. Inspect `resp.model` to learn which served.

## 2. `provider` order + allow_fallbacks

```json
{
  "model": "meta-llama/llama-3.3-70b-instruct",
  "provider": {"order": ["Together", "DeepInfra"], "allow_fallbacks": true}
}
```

## 3. Handle "No endpoints found"

This message (often in a 200 body) means the model id is invalid or no provider can serve it under your constraints. Reactions:

- Verify the model id against `GET /models`.
- Loosen `provider` constraints (`allow_fallbacks: true`, drop `only`).
- Advance to the next model in your client-side chain.

```python
def is_no_endpoints(err_msg: str) -> bool:
    return "No endpoints found" in err_msg
```

## 4. Handle "Provider returned error"

Upstream provider failed. Usually transient — retry, then fall back.

## Combined reliable client (Python)

```python
import os, time, requests

KEY = os.environ["OPENROUTER_API_KEY"]
URL = "https://openrouter.ai/api/v1/chat/completions"
H = {"Authorization": f"Bearer {KEY}", "Content-Type": "application/json",
     "HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"}

CHAIN = ["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6",
         "meta-llama/llama-3.3-70b-instruct:free"]

def reliable_chat(messages, retries_per_model=2):
    errors = []
    for model in CHAIN:
        for attempt in range(retries_per_model):
            try:
                r = requests.post(URL, headers=H,
                                  json={"model": model, "messages": messages,
                                        "max_tokens": 256,
                                        "provider": {"allow_fallbacks": True}},
                                  timeout=60)
            except requests.RequestException as e:
                errors.append(f"{model}: {e}")
                time.sleep(2 ** attempt)
                continue

            if r.status_code == 429 or r.status_code >= 500:
                errors.append(f"{model}: HTTP {r.status_code}")
                time.sleep(2 ** attempt)
                continue

            data = r.json()
            if isinstance(data, dict) and data.get("error"):
                msg = data["error"]["message"]
                errors.append(f"{model}: {msg}")
                if "No endpoints found" in msg:
                    break  # don't retry same bad model; go to next
                time.sleep(2 ** attempt)
                continue

            r.raise_for_status()
            return {"model": model, "content": data["choices"][0]["message"]["content"]}

    raise RuntimeError("all models failed: " + " | ".join(errors))

print(reliable_chat([{"role": "user", "content": "Hello"}]))
```

## Reliability checklist

- Always supply a `models` fallback array (diverse providers).
- Set `provider.allow_fallbacks: true` unless you must pin one provider.
- Distinguish transient (`Provider returned error`, 429, 5xx → retry) from terminal (`No endpoints found`, 400 → switch/abort) errors.
- Cap retries and overall latency.
- Have a graceful degradation path (cached or template answer).
- Monitor which models answer (`resp.model`) and alert on excessive fallback.

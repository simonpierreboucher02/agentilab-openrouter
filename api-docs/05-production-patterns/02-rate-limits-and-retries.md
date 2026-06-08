# Rate Limits and Retries

## What triggers limits

- **429 Too Many Requests** — too many requests in a window.
- Free (`:free`) models have stricter limits than paid models.
- Some providers impose per-model throughput caps.

Respect the `Retry-After` header when present.

## Backoff with jitter (Python)

```python
import os, time, random, requests

KEY = os.environ["OPENROUTER_API_KEY"]
URL = "https://openrouter.ai/api/v1/chat/completions"
H = {"Authorization": f"Bearer {KEY}", "Content-Type": "application/json",
     "HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"}

def chat(messages, model="openai/gpt-4o-mini", max_retries=6):
    payload = {"model": model, "messages": messages, "max_tokens": 256}
    for attempt in range(max_retries):
        r = requests.post(URL, headers=H, json=payload, timeout=60)

        if r.status_code == 429 or r.status_code >= 500:
            retry_after = r.headers.get("Retry-After")
            base = float(retry_after) if retry_after else (2 ** attempt)
            time.sleep(base + random.uniform(0, 0.5))   # jitter
            continue

        data = r.json()
        if isinstance(data, dict) and data.get("error"):
            msg = data["error"]["message"]
            if "Provider returned error" in msg and attempt < max_retries - 1:
                time.sleep((2 ** attempt) + random.uniform(0, 0.5))
                continue
            raise RuntimeError(msg)

        r.raise_for_status()
        return data["choices"][0]["message"]["content"]

    raise RuntimeError("retries exhausted")
```

## Backoff (JavaScript)

```javascript
async function chatWithRetry(messages, model = "openai/gpt-4o-mini", maxRetries = 6) {
  const H = {
    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
    "HTTP-Referer": "https://agentilab.example",
    "X-Title": "AgentiLab",
  };
  const body = JSON.stringify({ model, messages, max_tokens: 256 });

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const r = await fetch("https://openrouter.ai/api/v1/chat/completions",
      { method: "POST", headers: H, body });

    if (r.status === 429 || r.status >= 500) {
      const ra = r.headers.get("Retry-After");
      const waitMs = (ra ? Number(ra) : 2 ** attempt) * 1000 + Math.random() * 500;
      await new Promise((res) => setTimeout(res, waitMs));
      continue;
    }
    const data = await r.json();
    if (data.error) {
      if (String(data.error.message).includes("Provider returned error") && attempt < maxRetries - 1) {
        await new Promise((res) => setTimeout(res, 2 ** attempt * 1000));
        continue;
      }
      throw new Error(data.error.message);
    }
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return data.choices[0].message.content;
  }
  throw new Error("retries exhausted");
}
```

## Always handle error-in-200

A 200 can carry `{"error": {...}}` (`No endpoints found`, `Provider returned error`). Treat transient provider errors as retryable; treat hard errors (bad model id) as terminal — switch models or fail.

## Reducing limit pressure

| Tactic | Benefit |
|--------|---------|
| Spread load across models (`models` array) | Avoids hammering one provider |
| Pin faster providers (`provider.sort: "throughput"`) | Higher sustained rate |
| Client-side concurrency cap | Prevents self-inflicted 429s |
| Cache deterministic calls | Fewer requests |
| Prefer paid over `:free` for high volume | Higher limits |

## Concurrency cap (Python, asyncio)

```python
import asyncio

sem = asyncio.Semaphore(5)  # max 5 in flight

async def guarded(coro):
    async with sem:
        return await coro
```

See `02-api-reference/08-errors-and-rate-limits.md` and `03-fallback-and-reliability.md`.

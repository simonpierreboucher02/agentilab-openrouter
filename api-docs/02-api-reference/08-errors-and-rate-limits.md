# Errors and Rate Limits

## Error body shape

```json
{ "error": { "message": "Human-readable description", "code": 400 } }
```

## HTTP status codes

| Status | Meaning | Typical fix |
|--------|---------|-------------|
| 400 | Bad request (malformed body, invalid param/model) | Fix request; check model id |
| 401 | Missing/invalid/revoked API key | Check `OPENROUTER_API_KEY` |
| 402 | Insufficient credits | Add credits or use `:free` model |
| 408 | Request timeout | Retry; reduce prompt size |
| 429 | Rate limited | Back off and retry |
| 5xx | Provider/server error | Retry; add fallback `models` |

## Error inside a 200 response (critical)

OpenRouter may return **HTTP 200 with an `error` field** when a routing problem happens after the request is accepted. Common messages:

- `"No endpoints found for <model>"` — bad model id or no provider available.
- `"Provider returned error"` — the upstream provider failed.

**Always inspect the body for `error` before reading `choices`**, regardless of status code.

```python
def extract(resp):
    data = resp.json()
    if isinstance(data, dict) and data.get("error"):
        raise RuntimeError(data["error"].get("message", "unknown error"))
    return data["choices"][0]["message"]["content"]
```

## Robust request with retry + error-in-200 (Python)

```python
import os, time, requests

KEY = os.environ["OPENROUTER_API_KEY"]
URL = "https://openrouter.ai/api/v1/chat/completions"
H = {
    "Authorization": f"Bearer {KEY}",
    "Content-Type": "application/json",
    "HTTP-Referer": "https://agentilab.example",
    "X-Title": "AgentiLab",
}

def chat(messages, model="openai/gpt-4o-mini", max_retries=5):
    payload = {"model": model, "messages": messages, "max_tokens": 256}
    for attempt in range(max_retries):
        try:
            r = requests.post(URL, headers=H, json=payload, timeout=60)
        except requests.RequestException as e:
            if attempt == max_retries - 1:
                raise
            time.sleep(2 ** attempt)
            continue

        if r.status_code == 429 or r.status_code >= 500:
            retry_after = r.headers.get("Retry-After")
            wait = float(retry_after) if retry_after else 2 ** attempt
            time.sleep(wait)
            continue

        data = r.json()
        if isinstance(data, dict) and data.get("error"):
            msg = data["error"].get("message", "")
            # transient provider errors -> retry; hard errors -> raise
            if "Provider returned error" in msg and attempt < max_retries - 1:
                time.sleep(2 ** attempt)
                continue
            raise RuntimeError(msg)

        r.raise_for_status()
        return data["choices"][0]["message"]["content"]

    raise RuntimeError("exhausted retries")

print(chat([{"role": "user", "content": "Hello"}]))
```

## Retry with backoff (JavaScript)

```javascript
async function chat(messages, model = "openai/gpt-4o-mini", maxRetries = 5) {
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
      const wait = ra ? Number(ra) * 1000 : 2 ** attempt * 1000;
      await new Promise((res) => setTimeout(res, wait));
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
  throw new Error("exhausted retries");
}
```

## Rate limits

- Respect the `Retry-After` header when present.
- Free (`:free`) models have stricter limits than paid models.
- Use exponential backoff with jitter for 429s.
- Spread load across models via the `models` array.

See `05-production-patterns/02-rate-limits-and-retries.md` and `03-fallback-and-reliability.md`.

# API Design and Authentication

## OpenAI compatibility

OpenRouter mirrors the OpenAI REST schema. The core surface — `/chat/completions`, `/completions`, `/models` — uses the same request and response shapes, so the official OpenAI SDKs work by changing two settings:

```python
from openai import OpenAI
client = OpenAI(
    base_url="https://openrouter.ai/api/v1",   # change base URL
    api_key="<OPENROUTER_API_KEY>",            # change key
)
```

OpenRouter adds a few **extra** request fields on top of the OpenAI schema:

| Extra field | Purpose |
|-------------|---------|
| `models` | Fallback array of model ids to try in order |
| `provider` | Provider routing preferences (order, allow/deny, sort) |
| `transforms` | Prompt transforms, e.g. `["middle-out"]` |
| `route` | Routing strategy hint |

These are ignored by stock OpenAI servers, so the same client code stays portable.

## Base URL

```
https://openrouter.ai/api/v1
```

All endpoints are relative to this base.

## Authentication

Every request requires a Bearer token:

```
Authorization: Bearer sk-or-v1-...
Content-Type: application/json
```

### Optional ranking headers

| Header | Purpose |
|--------|---------|
| `HTTP-Referer` | Your site/app URL — used to rank your app on openrouter.ai |
| `X-Title` | Your app's display name |

```bash
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -H "HTTP-Referer: https://agentilab.example" \
  -H "X-Title: AgentiLab" \
  -d '{"model":"openai/gpt-4o-mini","messages":[{"role":"user","content":"Hi"}]}'
```

## Error model

Errors use a consistent body:

```json
{ "error": { "message": "Human-readable description", "code": 400 } }
```

Common HTTP statuses:

| Status | Meaning |
|--------|---------|
| 400 | Bad request (malformed body, invalid params) |
| 401 | Missing or invalid API key |
| 402 | Insufficient credits |
| 429 | Rate limited |
| 5xx | Upstream/provider/server error |

### Error inside a 200 (important)

OpenRouter can return **HTTP 200 with an `error` field** in the body when a provider routing problem occurs after the request was accepted — for example:

```json
{ "error": { "message": "No endpoints found for openai/nonexistent-model", "code": 404 } }
```

or `"Provider returned error"`. **Always check for `error` in the response body even on a 200 response.** Robust clients inspect `body.error` before reading `choices`.

```python
data = resp.json()
if "error" in data and data["error"]:
    raise RuntimeError(data["error"]["message"])
```

See `02-api-reference/08-errors-and-rate-limits.md` for the full treatment.

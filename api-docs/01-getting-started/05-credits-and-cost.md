# Credits and Cost

OpenRouter bills paid usage against a **credit balance**. This page shows how to check balance, read pricing, and keep costs low.

## Check your balance

### `GET /credits`

```bash
curl https://openrouter.ai/api/v1/credits \
  -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

```json
{ "data": { "total_credits": 25.0, "total_usage": 4.317 } }
```

Remaining = `total_credits - total_usage`.

### `GET /key`

```bash
curl https://openrouter.ai/api/v1/key \
  -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

```json
{
  "data": {
    "label": "agentilab-key",
    "usage": 4.317,
    "limit": 25.0,
    "limit_remaining": 20.683,
    "is_free_tier": false
  }
}
```

## Read per-model pricing

`GET /models` returns pricing per model. Prices are typically **per token** (string values).

```bash
curl https://openrouter.ai/api/v1/models \
  -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

```json
{
  "data": [
    {
      "id": "openai/gpt-4o-mini",
      "name": "OpenAI: GPT-4o-mini",
      "context_length": 128000,
      "pricing": {"prompt": "0.00000015", "completion": "0.0000006", "request": "0", "image": "0"}
    }
  ]
}
```

`pricing.prompt` and `pricing.completion` are cost per token (input/output). Multiply by token counts to estimate cost.

## Estimate cost in code (Python)

```python
import os, requests

KEY = os.environ["OPENROUTER_API_KEY"]
models = requests.get("https://openrouter.ai/api/v1/models",
                      headers={"Authorization": f"Bearer {KEY}"}, timeout=60).json()["data"]
price = {m["id"]: m["pricing"] for m in models}

def estimate(model, prompt_tokens, completion_tokens):
    p = price[model]
    return prompt_tokens * float(p["prompt"]) + completion_tokens * float(p["completion"])

print("$", estimate("openai/gpt-4o-mini", 1000, 500))
```

## Cost-control checklist

- Prefer `:free` variants for testing.
- Set `max_tokens` on every call.
- Use cheap models (`openai/gpt-4o-mini`) by default; escalate only when needed.
- Monitor `/credits` on a schedule; alert when low.
- Set a per-key `limit` on the dashboard.
- After a generation, fetch exact cost with `GET /generation?id=...` (see `02-api-reference/05-generation-stats.md`).

See `05-production-patterns/01-cost-control.md` for production patterns.

# Generation Stats

`GET /generation?id={genId}` returns cost and statistics for a past generation, including **native** token counts reported by the upstream provider. This is the authoritative source of exact cost for a request.

```
GET https://openrouter.ai/api/v1/generation?id=gen-...
Authorization: Bearer sk-or-v1-...
```

## Getting the generation id

Every chat/completions response includes an `id` (e.g. `gen-abc123`). Use it here.

```python
import os
from openai import OpenAI

client = OpenAI(base_url="https://openrouter.ai/api/v1",
                api_key=os.environ["OPENROUTER_API_KEY"])

resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "Hello"}],
    max_tokens=32,
)
gen_id = resp.id
print("generation id:", gen_id)
```

## Fetch the stats

```python
import requests

KEY = os.environ["OPENROUTER_API_KEY"]
stats = requests.get(
    "https://openrouter.ai/api/v1/generation",
    headers={"Authorization": f"Bearer {KEY}"},
    params={"id": gen_id},
    timeout=30,
).json()
print(stats)
```

```bash
curl "https://openrouter.ai/api/v1/generation?id=gen-abc123" \
  -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

## Example response (abridged)

```json
{
  "data": {
    "id": "gen-abc123",
    "model": "openai/gpt-4o-mini",
    "provider_name": "OpenAI",
    "tokens_prompt": 24,
    "tokens_completion": 18,
    "native_tokens_prompt": 24,
    "native_tokens_completion": 18,
    "total_cost": 0.0000144,
    "latency": 612,
    "finish_reason": "stop"
  }
}
```

| Field | Meaning |
|-------|---------|
| `model` / `provider_name` | Model and the upstream provider used |
| `tokens_prompt` / `tokens_completion` | Normalized token counts |
| `native_tokens_*` | Provider's own token counts |
| `total_cost` | Exact credit cost of this generation |
| `latency` | Generation latency (ms) |
| `finish_reason` | Why generation stopped |

## Why use it

- Reconcile exact spend per request (`total_cost`).
- Audit which provider actually served a routed request.
- Compare native vs normalized token counts.

Note: stats may be available shortly after the generation completes. If you query immediately and get nothing, retry after a brief delay.

> Verification needed: confirm exact field names and availability timing with <https://openrouter.ai/docs>.

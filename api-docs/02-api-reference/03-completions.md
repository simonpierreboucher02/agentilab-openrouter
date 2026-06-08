# Completions (Legacy)

`POST /completions` is the legacy text-completion endpoint (single `prompt` string instead of a `messages` array). Prefer `/chat/completions` for almost all use cases; this exists for compatibility with older code.

```
POST https://openrouter.ai/api/v1/completions
Authorization: Bearer sk-or-v1-...
Content-Type: application/json
```

## Request

| Param | Type | Description |
|-------|------|-------------|
| `model` | string | **Required.** Model id. |
| `prompt` | string | **Required.** The text prompt. |
| `max_tokens` | int | Max output tokens. |
| `temperature` | number | Sampling temperature. |
| `top_p` | number | Nucleus sampling. |
| `stream` | bool | SSE streaming. |
| `stop` | string/array | Stop sequences. |
| `models`, `provider`, `transforms`, `route` | — | Same OpenRouter routing fields as chat. |

## Example (curl)

```bash
curl https://openrouter.ai/api/v1/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openai/gpt-4o-mini",
    "prompt": "Write a haiku about routers:",
    "max_tokens": 60
  }'
```

## Example (Python, OpenAI SDK)

```python
import os
from openai import OpenAI

client = OpenAI(base_url="https://openrouter.ai/api/v1",
                api_key=os.environ["OPENROUTER_API_KEY"])

resp = client.completions.create(
    model="openai/gpt-4o-mini",
    prompt="Write a haiku about routers:",
    max_tokens=60,
)
print(resp.choices[0].text)
```

## Response

```json
{
  "id": "gen-...",
  "model": "openai/gpt-4o-mini",
  "choices": [{"text": "...", "finish_reason": "stop", "index": 0}],
  "usage": {"prompt_tokens": 8, "completion_tokens": 17, "total_tokens": 25}
}
```

Note: the choice uses `text`, not `message`. Migrate to `/chat/completions` when you can — it supports tools, system prompts, and multi-turn conversations.

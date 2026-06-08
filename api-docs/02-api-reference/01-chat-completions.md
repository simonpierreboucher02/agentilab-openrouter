# Chat Completions

> **FEATURED**

`POST /chat/completions` is the primary endpoint. It is OpenAI-compatible and adds OpenRouter-specific routing fields.

```
POST https://openrouter.ai/api/v1/chat/completions
Authorization: Bearer sk-or-v1-...
Content-Type: application/json
```

## Request parameters

| Param | Type | Description |
|-------|------|-------------|
| `model` | string | **Required.** Model id, e.g. `openai/gpt-4o-mini`. |
| `messages` | array | **Required.** Chat messages `{role, content}`; roles `system`/`user`/`assistant`/`tool`. |
| `max_tokens` | int | Max output tokens (caps cost). |
| `temperature` | number | Sampling temperature (0–2). |
| `top_p` | number | Nucleus sampling. |
| `stream` | bool | Stream tokens via SSE. |
| `tools` | array | Tool/function definitions (OpenAI schema). |
| `tool_choice` | string/object | `auto`, `none`, `required`, or a specific tool. |
| `response_format` | object | e.g. `{"type": "json_object"}` for JSON mode. |
| `stop` | string/array | Stop sequences. |
| `seed` | int | Determinism hint (provider-dependent). |
| `models` | array | **OpenRouter:** fallback model ids, tried in order. |
| `provider` | object | **OpenRouter:** provider routing prefs (see `06-provider-routing.md`). |
| `transforms` | array | **OpenRouter:** prompt transforms, e.g. `["middle-out"]`. |
| `route` | string | **OpenRouter:** routing strategy hint. |

## Response schema

```json
{
  "id": "gen-...",
  "model": "openai/gpt-4o-mini",
  "object": "chat.completion",
  "created": 1717000000,
  "choices": [
    {
      "index": 0,
      "message": {"role": "assistant", "content": "..."},
      "finish_reason": "stop"
    }
  ],
  "usage": {"prompt_tokens": 24, "completion_tokens": 18, "total_tokens": 42}
}
```

`finish_reason` values: `stop`, `length`, `tool_calls`, `content_filter`.

> Always check for a top-level `error` field even on HTTP 200 (see `08-errors-and-rate-limits.md`).

## Basic example (Python, OpenAI SDK)

```python
import os
from openai import OpenAI

client = OpenAI(base_url="https://openrouter.ai/api/v1",
                api_key=os.environ["OPENROUTER_API_KEY"])

resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "Name three primary colors."}],
    max_tokens=64,
    temperature=0.2,
    extra_headers={"HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"},
)
print(resp.choices[0].message.content)
```

## Streaming

### Python (OpenAI SDK)

```python
stream = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "Count to five."}],
    stream=True,
)
for chunk in stream:
    delta = chunk.choices[0].delta.content
    if delta:
        print(delta, end="", flush=True)
print()
```

### curl (SSE)

```bash
curl -N https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"openai/gpt-4o-mini","stream":true,
       "messages":[{"role":"user","content":"Count to five."}]}'
```

Streaming emits `data: {...}` lines and ends with `data: [DONE]`.

## Tool calling

```python
tools = [{
    "type": "function",
    "function": {
        "name": "get_weather",
        "description": "Get current weather for a city",
        "parameters": {
            "type": "object",
            "properties": {"city": {"type": "string"}},
            "required": ["city"],
        },
    },
}]

resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "What's the weather in Paris?"}],
    tools=tools,
    tool_choice="auto",
)
msg = resp.choices[0].message
if msg.tool_calls:
    for call in msg.tool_calls:
        print(call.function.name, call.function.arguments)
```

See `04-agent-integrations/02-tool-calling.md` for the full tool-result loop.

## JSON mode

```python
resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "Return {\"ok\": true} as JSON."}],
    response_format={"type": "json_object"},
)
```

## With fallback + provider routing (raw)

```bash
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openai/gpt-4o-mini",
    "models": ["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6"],
    "provider": {"sort": "price", "allow_fallbacks": true},
    "transforms": ["middle-out"],
    "messages": [{"role": "user", "content": "Hello"}],
    "max_tokens": 128
  }'
```

> Verification needed: confirm full parameter list and `route` semantics with <https://openrouter.ai/docs>.

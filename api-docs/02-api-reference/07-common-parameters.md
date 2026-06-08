# Common Parameters

Parameters shared across `/chat/completions` (and most also `/completions`).

## Standard (OpenAI-compatible)

| Param | Type | Default | Notes |
|-------|------|---------|-------|
| `model` | string | — | Required. `author/model[:variant]`. |
| `messages` | array | — | Required for chat. `{role, content}`. |
| `max_tokens` | int | provider default | Cap output length and cost. |
| `temperature` | number | 1.0 | 0 = deterministic-ish, higher = more random. Range 0–2. |
| `top_p` | number | 1.0 | Nucleus sampling; use instead of temperature, not both. |
| `frequency_penalty` | number | 0 | Penalize repeated tokens. |
| `presence_penalty` | number | 0 | Encourage new topics. |
| `stop` | string/array | — | Stop sequences. |
| `seed` | int | — | Determinism hint (provider-dependent). |
| `stream` | bool | false | SSE streaming. |
| `tools` | array | — | Tool/function definitions. |
| `tool_choice` | string/object | `auto` | `auto`/`none`/`required`/specific tool. |
| `response_format` | object | — | `{"type":"json_object"}` for JSON mode. |
| `logprobs` / `top_logprobs` | bool/int | — | Token log-probabilities (provider-dependent). |

## OpenRouter-specific

| Param | Type | Notes |
|-------|------|-------|
| `models` | array | Fallback model ids, tried in order. |
| `provider` | object | Provider routing prefs (`order`, `sort`, `only`, `ignore`, `allow_fallbacks`, ...). |
| `transforms` | array | Prompt transforms, e.g. `["middle-out"]`. |
| `route` | string | Routing strategy hint. |

## Practical defaults for cost-aware apps

```json
{
  "model": "openai/gpt-4o-mini",
  "max_tokens": 512,
  "temperature": 0.2,
  "messages": [ ... ]
}
```

- Always set `max_tokens` — unbounded output is the most common cost surprise.
- Low `temperature` (0–0.3) for factual/tool tasks; higher for creative.
- Prefer setting either `temperature` or `top_p`, not both.

## Parameter support varies by provider

Not every provider supports every parameter. Use `provider.require_parameters: true` to only route to providers that honor all the parameters you send, avoiding silent drops.

> Verification needed: per-parameter provider support is documented per model at <https://openrouter.ai/docs>.

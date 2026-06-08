# Reference — Chat Parameters

Parameters for `openrouter_chat`, including the OpenRouter-specific `models` (fallback) and `provider` (routing), plus transforms.

---

## Core parameters

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | **Yes** | Primary model id, e.g. `openai/gpt-4o-mini` |
| `messages` | array | **Yes** | OpenAI chat messages: `{ "role": "system"|"user"|"assistant", "content": "..." }` |
| `max_tokens` | number | No (set it!) | Output cap — bounds cost. Always set. |
| `temperature` | number | No | Sampling 0–2; lower = more deterministic |
| `top_p` | number | No | Nucleus sampling (0–1) |
| `stream` | boolean | No | Stream tokens; default `false` |

---

## `models` — fallback list

An ordered array of model ids tried after the primary `model` if it fails or has no endpoint.

```json
{
  "model": "anthropic/claude-sonnet-4-6",
  "models": ["openai/gpt-4o-mini", "moonshotai/kimi-k2.6:free"],
  "messages": [ { "role": "user", "content": "..." } ],
  "max_tokens": 300
}
```

- Order from **preferred → cheap-safe fallback**.
- The response `model` field tells you which one actually ran.
- This is the primary defense against `No endpoints found` and provider-error-in-200.

---

## `provider` — routing preferences

An object expressing how OpenRouter should route among providers that serve the model. Typical knobs include provider order, allow/deny lists, and sorting (e.g. by price or throughput).

```json
{
  "model": "meta-llama/llama-3.3-70b-instruct",
  "provider": {
    "order": ["Together", "Fireworks"],
    "allow_fallbacks": true
  },
  "messages": [ { "role": "user", "content": "..." } ],
  "max_tokens": 200
}
```

Use `provider` to pin to a preferred/cheapest provider, avoid a flaky one, or constrain which providers see your data.

> Verification needed: confirm exact `provider` fields with <https://openrouter.ai/docs>.

---

## Transforms

OpenRouter supports message **transforms** (e.g. middle-out compression to fit long inputs into a model's context window). When supported, pass a `transforms` array in the request body via `openrouter_request` to `/chat/completions`, or — if exposed — within `openrouter_chat`.

```json
{
  "model": "openai/gpt-4o-mini",
  "messages": [ { "role": "user", "content": "<very long input>" } ],
  "transforms": ["middle-out"],
  "max_tokens": 300
}
```

> Verification needed: confirm transform names and availability with <https://openrouter.ai/docs>.

---

## Recommended defaults

| Param | Default to |
|-------|-----------|
| `model` | `openai/gpt-4o-mini` (or a `:free` model) |
| `max_tokens` | Always set; size to the task |
| `temperature` | `0.2`–`0.4` for factual, higher for creative |
| `models` | A 1–2 item fallback list |

See [models.md](models.md) and [best-practices.md](best-practices.md).

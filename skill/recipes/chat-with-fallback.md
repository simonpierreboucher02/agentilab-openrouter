# Recipe — Chat with Fallback

## Goal

Run a chat completion that self-recovers if the primary model is unavailable, by supplying an ordered `models` fallback list.

## When

Use for **every** production chat. Especially important with `:free` models (which may have no endpoint at busy times) and frontier models (which can hit provider outages).

## Inputs

| Input | Example |
|-------|---------|
| Primary `model` | `anthropic/claude-sonnet-4-6` |
| Fallback `models` | `["openai/gpt-4o-mini", "moonshotai/kimi-k2.6:free"]` |
| `messages` | OpenAI-style chat turns |
| `max_tokens` | Output cap (always set) |

## Steps

1. Choose a primary model for quality.
2. Build a fallback list ordered preferred → cheap-safe.
3. Call `openrouter_chat` with `model`, `models`, `messages`, and `max_tokens`.
4. Read `model` from the response to learn which one ran.
5. Cite model id + usage tokens.

## Example

```json
{
  "name": "openrouter_chat",
  "arguments": {
    "model": "anthropic/claude-sonnet-4-6",
    "models": ["openai/gpt-4o-mini", "moonshotai/kimi-k2.6:free"],
    "messages": [
      { "role": "system", "content": "You are concise." },
      { "role": "user", "content": "Explain idempotency in one sentence." }
    ],
    "max_tokens": 120,
    "temperature": 0.3
  }
}
```

**Output:**

```json
{
  "id": "gen-1b2c",
  "model": "openai/gpt-4o-mini",
  "choices": [
    { "index": 0, "message": { "role": "assistant", "content": "An operation is idempotent if applying it multiple times yields the same result as applying it once." }, "finish_reason": "stop" }
  ],
  "usage": { "prompt_tokens": 24, "completion_tokens": 21, "total_tokens": 45 }
}
```

Here the primary was unavailable, so the fallback `openai/gpt-4o-mini` ran (see `model`).

## Output

A completion plus knowledge of which model produced it. Report: *"Answered with `openai/gpt-4o-mini` (45 tokens)."*

## Edge cases

- **All models fail** → surface the error; check `openrouter_models`/`openrouter_model_endpoints` and budget (`402`).
- **Provider-error-in-200** → the server flags it; the fallback list usually recovers automatically.
- **Cost drift** → confirm which model ran; a fallback may be cheaper or pricier than the primary.

## Production notes

- Keep the fallback list short (1–2 entries) to bound latency.
- Pair with `OPENROUTER_MAX_RETRIES` for transient `429`/`5xx`.
- Consider ending the list with a `:free` model as a last-resort, zero-cost option.

See [reference/parameters.md](../reference/parameters.md).

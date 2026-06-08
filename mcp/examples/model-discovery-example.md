# Example — Model Discovery

Use `openrouter_models` to browse the catalog, then `openrouter_model_endpoints` to inspect providers and pricing for a chosen model.

---

## Goal

Find a cheap model with enough context length, and confirm a provider actually serves it before chatting.

## Step 1 — List the catalog

```json
{ "name": "openrouter_models", "arguments": {} }
```

**Output (excerpt):**

```json
{
  "data": [
    {
      "id": "openai/gpt-4o-mini",
      "name": "OpenAI: GPT-4o-mini",
      "context_length": 128000,
      "pricing": { "prompt": "0.00000015", "completion": "0.0000006" }
    },
    {
      "id": "moonshotai/kimi-k2.6:free",
      "name": "MoonshotAI: Kimi K2.6 (free)",
      "context_length": 200000,
      "pricing": { "prompt": "0", "completion": "0" }
    },
    {
      "id": "anthropic/claude-sonnet-4-6",
      "name": "Anthropic: Claude Sonnet 4.6",
      "context_length": 200000,
      "pricing": { "prompt": "0.000003", "completion": "0.000015" }
    }
  ]
}
```

**How to read it:**

- `pricing.prompt` / `pricing.completion` are **per-token** prices (strings). `"0"` means free.
- `context_length` is the max combined input+output window.
- Rank candidates by price, then filter by required context length.

## Step 2 — Inspect a model's providers

Split the id into `author` and `slug`. For `openai/gpt-4o-mini`: `author = "openai"`, `slug = "gpt-4o-mini"`.

```json
{
  "name": "openrouter_model_endpoints",
  "arguments": { "author": "openai", "slug": "gpt-4o-mini" }
}
```

**Output:**

```json
{
  "data": {
    "id": "openai/gpt-4o-mini",
    "endpoints": [
      {
        "provider_name": "OpenAI",
        "context_length": 128000,
        "pricing": { "prompt": "0.00000015", "completion": "0.0000006" }
      }
    ]
  }
}
```

A non-empty `endpoints` array confirms the model is serveable — avoiding `No endpoints found` at chat time. If empty, pick another model or add a fallback list.

## Step 3 — Chat with the chosen model

```json
{
  "name": "openrouter_chat",
  "arguments": {
    "model": "openai/gpt-4o-mini",
    "messages": [ { "role": "user", "content": "Hello!" } ],
    "max_tokens": 50
  }
}
```

## Edge cases

- A `:free` model may show an empty `endpoints` list at busy times — supply a fallback `models` list.
- New/renamed models can appear or vanish; always discover from the live catalog rather than hardcoding.

See [Agent Usage](../docs/06-agent-usage.md).

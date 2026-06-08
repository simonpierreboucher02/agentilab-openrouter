# Recipe — Find the Cheapest Viable Model

## Goal

Pick the lowest-cost model that meets the task's quality and context-length needs, then chat with it.

## When

Use for high-volume, cost-sensitive, or experimental work — anywhere you want to minimize spend.

## Inputs

| Input | Example |
|-------|---------|
| Required context length | `>= 16000` tokens |
| Quality floor | "good enough for drafting" |
| Free OK? | Yes (prefer `:free` for experiments) |

## Steps

1. Call `openrouter_models` to fetch the catalog.
2. Filter to entries with `context_length` >= your requirement.
3. Sort ascending by `pricing.completion` (output dominates cost), tie-break on `pricing.prompt`.
4. Prefer a `:free` entry if quality is sufficient.
5. Confirm the candidate is serveable with `openrouter_model_endpoints`.
6. Chat with `openrouter_chat`, setting `max_tokens` and a fallback `models` list.

## Example

Step 1 — list:

```json
{ "name": "openrouter_models", "arguments": {} }
```

Excerpt:

```json
{
  "data": [
    { "id": "moonshotai/kimi-k2.6:free", "context_length": 200000, "pricing": { "prompt": "0", "completion": "0" } },
    { "id": "openai/gpt-4o-mini", "context_length": 128000, "pricing": { "prompt": "0.00000015", "completion": "0.0000006" } },
    { "id": "anthropic/claude-sonnet-4-6", "context_length": 200000, "pricing": { "prompt": "0.000003", "completion": "0.000015" } }
  ]
}
```

Step 4–5 — prefer free, confirm it serves:

```json
{ "name": "openrouter_model_endpoints", "arguments": { "author": "moonshotai", "slug": "kimi-k2.6:free" } }
```

Step 6 — chat with a paid fallback in case the free endpoint is busy:

```json
{
  "name": "openrouter_chat",
  "arguments": {
    "model": "moonshotai/kimi-k2.6:free",
    "models": ["openai/gpt-4o-mini"],
    "messages": [ { "role": "user", "content": "Draft release notes for v1.2." } ],
    "max_tokens": 300
  }
}
```

## Output

The cheapest serveable model that fits the task, plus a completion. Cite the model that ran and its tokens.

## Edge cases

- **Free model has no endpoint** → the paid fallback (`openai/gpt-4o-mini`) runs; cost is small but non-zero.
- **Pricing as strings** → parse `pricing.*` numerically before sorting.
- **Quality too low** → step up one tier (e.g. `openai/gpt-4o-mini` → `anthropic/claude-3.5-haiku`).

## Production notes

- Cache the catalog briefly; it changes but not every second.
- Re-run discovery periodically — new cheaper models appear often.
- For batches, estimate cost = `(prompt_tokens * pricing.prompt) + (max_tokens * pricing.completion)` per call.

See [reference/models.md](../reference/models.md).

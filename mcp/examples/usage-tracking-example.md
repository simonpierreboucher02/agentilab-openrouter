# Example — Usage & Cost Tracking

Use `openrouter_key`, `openrouter_credits`, and the generic `openrouter_request` (`/generation?id=`) to monitor budget and measure exact per-call cost.

---

## Goal

Know how much budget remains, total account spend, and the precise cost of a specific generation.

## Step 1 — Inspect the key

```json
{ "name": "openrouter_key", "arguments": {} }
```

**Output:**

```json
{
  "data": {
    "label": "agentilab-mcp",
    "usage": 3.4172,
    "limit": 25.0,
    "limit_remaining": 21.5828,
    "is_free_tier": false
  }
}
```

- `usage` — spent on this key so far.
- `limit` / `limit_remaining` — the key's cap and what's left.
- `is_free_tier` — whether the key is restricted to free usage.

Use `limit_remaining` to gate expensive batches: if it's low, switch to a `:free` model or abort.

## Step 2 — Check account credits

```json
{ "name": "openrouter_credits", "arguments": {} }
```

**Output:**

```json
{ "data": { "total_credits": 25.0, "total_usage": 3.4172 } }
```

Account-level view across all keys: `total_credits` purchased vs `total_usage` consumed.

## Step 3 — Measure a specific call's exact cost

After an `openrouter_chat` call returns `id` (e.g. `gen-9a2f`), query the generation endpoint via the generic tool:

```json
{
  "name": "openrouter_request",
  "arguments": { "method": "GET", "path": "/generation?id=gen-9a2f" }
}
```

**Output:**

```json
{
  "data": {
    "id": "gen-9a2f",
    "model": "openai/gpt-4o-mini",
    "provider_name": "OpenAI",
    "tokens_prompt": 29,
    "tokens_completion": 44,
    "total_cost": 0.0000307
  }
}
```

`total_cost` is the exact billed amount for that generation — more precise than estimating from token counts.

## Putting it together (agent budget gate)

```text
1. openrouter_key -> if limit_remaining < threshold, switch to a :free model.
2. openrouter_chat -> capture response.id.
3. openrouter_request /generation?id=<id> -> record total_cost.
4. Periodically openrouter_credits -> reconcile total_usage vs total_credits.
```

## Edge cases

- `/generation?id=` may take a moment to populate after a call; retry briefly if not found.
- On `is_free_tier: true`, paid models will fail with `402` — use `:free` variants.

See [Production Deployment](../docs/07-production-deployment.md) for cost-monitoring practices.

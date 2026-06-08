# Recipe — Track Usage & Cost

## Goal

Monitor remaining budget, total account spend, and the exact cost of a specific generation.

## When

Before large/expensive batches, for ongoing cost monitoring, and when reconciling spend.

## Inputs

| Input | Source |
|-------|--------|
| Generation id | `response.id` from a prior `openrouter_chat` call |
| Budget threshold | Your policy, e.g. abort if `limit_remaining < 1.0` |

## Steps

1. Call `openrouter_key` → read `usage`, `limit`, `limit_remaining`, `is_free_tier`.
2. If `limit_remaining` is below threshold, switch to a `:free` model or abort.
3. Call `openrouter_credits` → reconcile `total_usage` vs `total_credits`.
4. After a chat, call `openrouter_request` `/generation?id=<id>` → read `total_cost`.

## Example

Budget check:

```json
{ "name": "openrouter_key", "arguments": {} }
```

```json
{ "data": { "label": "agentilab-mcp", "usage": 3.4172, "limit": 25.0, "limit_remaining": 21.5828, "is_free_tier": false } }
```

Account view:

```json
{ "name": "openrouter_credits", "arguments": {} }
```

```json
{ "data": { "total_credits": 25.0, "total_usage": 3.4172 } }
```

Exact cost of a generation (`gen-1b2c`):

```json
{ "name": "openrouter_request", "arguments": { "method": "GET", "path": "/generation?id=gen-1b2c" } }
```

```json
{ "data": { "id": "gen-1b2c", "model": "openai/gpt-4o-mini", "tokens_prompt": 24, "tokens_completion": 21, "total_cost": 0.0000147 } }
```

## Output

A clear budget picture: remaining on the key, account-level spend, and per-call cost.

## Edge cases

- **`/generation?id=` not ready** → may lag a moment after the call; retry briefly.
- **`is_free_tier: true`** → paid models return `402`; restrict to `:free`.
- **`limit` is null/unset** → key has no per-key cap; rely on account credits and the dashboard limit.

## Production notes

- Run the `openrouter_key` check as a pre-flight gate before batches.
- Alert when `limit_remaining` nears zero to avoid `402` mid-run.
- Persist `total_cost` per call for auditing and per-feature cost attribution.

See [reference/best-practices.md](../reference/best-practices.md) and the MCP [usage-tracking example](../../mcp/examples/usage-tracking-example.md).

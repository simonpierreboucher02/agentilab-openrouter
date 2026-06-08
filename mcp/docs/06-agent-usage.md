# 06 — Agent Usage

How an autonomous agent should use the OpenRouter MCP server: discover the right model, route a chat through it, control cost, and cite its work.

---

## Core loop

1. **Discover** — use `openrouter_models` to browse the catalog (price, context length). Narrow to candidates.
2. **Inspect** — use `openrouter_model_endpoints` on a candidate to confirm providers exist and compare per-provider pricing.
3. **Chat** — call `openrouter_chat` with the chosen `model`, a `max_tokens` cap, and a `models` fallback list.
4. **Verify** — read `usage` from the response; check budget with `openrouter_key` / `openrouter_credits`.
5. **Cite** — report the **model id** used and the **usage tokens** consumed.

---

## Decision flow

```mermaid
flowchart TD
    A[Task arrives] --> B{Know a good model id?}
    B -- No --> C[openrouter_models: list catalog]
    C --> D[Filter by price + context length]
    D --> E[openrouter_model_endpoints: confirm providers + price]
    B -- Yes --> E
    E --> F[openrouter_chat: model + max_tokens + models fallback]
    F --> G{Success?}
    G -- "No endpoints / Provider error" --> H[Retry via fallback models list]
    H --> F
    G -- "402 credits" --> I[Switch to :free model or top up]
    I --> F
    G -- Yes --> J[Read usage tokens]
    J --> K[openrouter_key / openrouter_credits: check budget]
    K --> L[Cite model id + tokens used]
```

---

## Choosing a model

Pick by **price** and **context length**, weighed against quality needs.

| Priority | Strategy |
|----------|----------|
| Lowest cost | Prefer a `:free` model (e.g. `moonshotai/kimi-k2.6:free`) for experiments and drafts |
| Cheap + reliable | `openai/gpt-4o-mini` — the recommended cheap default |
| Long inputs | Sort catalog by `context_length`; confirm the window covers your prompt |
| Best quality | A frontier model like `anthropic/claude-sonnet-4-6` — reserve for tasks that need it |

The catalog from `openrouter_models` carries `pricing.prompt` and `pricing.completion` (per token, as strings) and `context_length` — use those to rank candidates programmatically.

---

## Fallback routing

Always pass a `models` array as insurance:

```json
{
  "model": "anthropic/claude-sonnet-4-6",
  "models": ["openai/gpt-4o-mini", "moonshotai/kimi-k2.6:free"],
  "messages": [ { "role": "user", "content": "..." } ],
  "max_tokens": 300
}
```

OpenRouter tries the primary `model`, then each id in `models`, until one succeeds. Order from preferred to cheapest-safe-fallback.

Use `provider` to express routing preferences (e.g. provider order, allow/deny) when a model is served by several providers.

---

## Cost discipline

- **Always set `max_tokens`** — it bounds the most variable cost (output).
- **Default cheap** — start with `openai/gpt-4o-mini` or a `:free` model; escalate only if quality is insufficient.
- **Check budget** — call `openrouter_key` (limit/remaining) or `openrouter_credits` (total) before large batches.
- **Measure exact cost** — after a call, use `openrouter_request` with `/generation?id=<gen-id>` to read the precise `total_cost`.

---

## Citing work

When the agent reports an answer, it should cite:

- The **model id** actually used (note: with a fallback list, this may differ from the primary `model` — read `model` from the response).
- The **usage tokens** (`prompt_tokens`, `completion_tokens`, `total_tokens`).

Example citation: *"Generated with `openai/gpt-4o-mini` (45 total tokens)."*

This makes runs auditable and cost-attributable.

---

## Anti-patterns

| Don't | Do |
|-------|----|
| Hardcode an unknown model id and hope | Discover/confirm via `openrouter_models` / `openrouter_model_endpoints` |
| Omit `max_tokens` | Always cap output |
| Use a frontier model for trivial tasks | Default to cheap/free; escalate deliberately |
| Treat a `200` with `{"error":...}` as success | Recognize it as a provider error; retry/fallback |
| Forget to report which model ran | Cite model id + tokens |

See [Tools Reference](03-tools-reference.md) and [Error Handling](05-error-handling.md).

> Verification needed: confirm model availability and pricing fields with <https://openrouter.ai/docs>.

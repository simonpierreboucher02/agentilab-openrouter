---
title: OpenRouter Skill
featured: true
---

# OpenRouter Skill

A playbook for using the OpenRouter MCP server well: pick the right model, route chats across 300+ models with fallback, control cost, and handle errors. Use imperative voice; follow these steps exactly.

---

## 1. Name

`openrouter` — unified gateway skill for the OpenRouter MCP server (one key, 300+ models, OpenAI-compatible).

## 2. Purpose

Enable an agent to reach **300+ LLMs** from many providers through **one API key** and **one OpenAI-compatible interface**, with automatic routing and fallback. Use this skill to choose models by price/context, run chats reliably, and keep spend under control.

## 3. When to use OpenRouter

Use OpenRouter when you need:

- **One key for many models** — avoid integrating each provider separately.
- **Compare / route across providers** — try several models for the same task.
- **Automatic fallback** — keep working when a provider is down or rate-limited.
- **Free models** — run experiments at $0 with `:free` variants.

## 4. When NOT to use OpenRouter

Skip OpenRouter and call the provider's native API when:

- You need a **provider-specific feature only available on the native API** (e.g. a bleeding-edge beta, a proprietary tool/endpoint, or fine-grained controls not exposed through OpenRouter's OpenAI-compatible surface).
- You have a strict **data-residency / contractual** requirement that mandates a direct provider relationship.

## 5. Environment

| Variable | Required | Purpose |
|----------|----------|---------|
| `OPENROUTER_API_KEY` | **Yes** | Key `sk-or-v1-...` from <https://openrouter.ai/keys> |
| `OPENROUTER_REFERER` | No | `HTTP-Referer` for attribution |
| `OPENROUTER_TITLE` | No | `X-Title` app name (default `AgentiLab`) |

Never put the real key in tracked files; use `your_api_key`.

## 6. Operations (6 tools)

| Tool | Use it to |
|------|-----------|
| `openrouter_chat` | Generate text from any model (primary tool) |
| `openrouter_models` | List the catalog (price, context length) |
| `openrouter_model_endpoints` | See providers + pricing for one model |
| `openrouter_key` | Check key label, usage, limit, remaining |
| `openrouter_credits` | Check account credits vs usage |
| `openrouter_request` | Call any other endpoint (e.g. `/generation?id=`, `/completions`) |

## 7. Model selection

- **Id format:** `author/model[:variant]`, e.g. `openai/gpt-4o-mini`, `anthropic/claude-sonnet-4-6`, `moonshotai/kimi-k2.6:free`. The `:free` suffix selects the no-cost variant.
- **Discover** with `openrouter_models`; rank by `pricing.prompt`/`pricing.completion` and filter by `context_length`.
- **Confirm providers** with `openrouter_model_endpoints` (`author` + `slug`) before committing.
- **Default cheap:** use `openai/gpt-4o-mini` unless quality demands more.

## 8. Chat workflow

- Build OpenAI-style `messages` (`system`/`user`/`assistant`).
- **Always set `max_tokens`** to cap output cost.
- Pass a `models` **fallback list** (preferred → cheap-safe) so failures self-recover.
- Use `provider` to express routing preferences when multiple providers serve the model.
- Read `model` and `usage` from the response.

## 9. Cost control (CRITICAL)

- **Pick cheap or `:free` models** — start low, escalate only if needed.
- **Always set `max_tokens`.**
- **Check budget** with `openrouter_credits` and `openrouter_key` before large runs.
- **Prefer `:free`** for experiments and high-volume drafting.
- **Cache** results; don't re-ask identical prompts.
- Measure exact cost via `openrouter_request` → `/generation?id=`.

## 10. Reliability

- Provide a **fallback `models` list** on every chat.
- Handle `No endpoints found for model` — verify id, drop `:free`, or rely on fallback.
- Handle `Provider returned error` (even on a `200` body) — retry or fall back.
- Let the server **retry** `429`/`5xx` with backoff.

## 11. Error handling

| Code / case | Reaction |
|-------------|----------|
| `401` | Fix `OPENROUTER_API_KEY`; do not retry blindly |
| `402` insufficient credits | Switch to a `:free` model or top up |
| `429` rate limit | Back off; let server retries run; change model |
| Provider-error-in-200 | Treat as failure; retry / fallback |

## 12. Security

- **Never expose the `sk-or-` key** in output, logs, or files. The server redacts it; you must too.
- Use a credit-capped, per-app key.

## 13. Attribution

Set `HTTP-Referer` (`OPENROUTER_REFERER`) and `X-Title` (`OPENROUTER_TITLE`) so usage is attributed on OpenRouter rankings. These don't affect billing or routing.

## 14. Agent checklist

- [ ] Chose a model by price/context (cheap/`:free` default).
- [ ] Confirmed id via catalog/endpoints when unsure.
- [ ] Set `max_tokens`.
- [ ] Added a `models` fallback list.
- [ ] Checked budget for large runs.
- [ ] Handled `401`/`402`/`429`/provider-error.
- [ ] Did not expose the key.
- [ ] Cited model id + usage tokens.

## 15. Example workflows

- **Cheap chat with fallback:** [recipes/chat-with-fallback.md](recipes/chat-with-fallback.md)
- **Find the cheapest viable model:** [recipes/cheapest-model.md](recipes/cheapest-model.md)
- **Track usage and cost:** [recipes/track-usage.md](recipes/track-usage.md)

## 16. Common mistakes

| Mistake | Fix |
|---------|-----|
| Wrong model id | Discover/confirm via `openrouter_models` / `openrouter_model_endpoints` |
| Forgetting `:free` when you wanted $0 | Append `:free` to the id |
| No `max_tokens` | Always cap output |
| No fallback list | Add `models` array |
| Ignoring credits | Check `openrouter_key` / `openrouter_credits` first |
| Exposing the key | Never print `sk-or-...` |

## 17. Maintenance

- The catalog changes; re-discover models rather than hardcoding ids.
- Periodically reconcile `openrouter_credits` (`total_usage` vs `total_credits`).
- Rotate the key if it may have leaked.
- Re-read [reference/best-practices.md](reference/best-practices.md) when behavior drifts.

> Verification needed: confirm current model ids and pricing with <https://openrouter.ai/docs>.

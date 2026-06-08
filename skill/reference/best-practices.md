# Reference — Best Practices

Operating principles for using OpenRouter well: model choice, cost, fallback, attribution, and security.

---

## Model choice

- **Default cheap.** Start with `openai/gpt-4o-mini` or a `:free` model. Escalate to a frontier model (e.g. `anthropic/claude-sonnet-4-6`) only when quality demands it.
- **Discover, don't hardcode.** Use `openrouter_models` to find current ids, prices, and context lengths. Confirm providers with `openrouter_model_endpoints`.
- **Match context to task.** Filter by `context_length`; don't pay for a giant window you won't use.
- **Right-size quality.** Trivial tasks (formatting, classification, drafts) belong on cheap/free models.

## Cost

- **Always set `max_tokens`.** It bounds the most variable cost.
- **Prefer `:free` for experiments** and high-volume drafting (mind rate limits).
- **Gate large runs** on `openrouter_key` (`limit_remaining`) and `openrouter_credits`.
- **Measure exact cost** via `openrouter_request` → `/generation?id=`.
- **Cache** results; never re-issue identical prompts.
- Remember: successful **retries still bill tokens**.

## Fallback & reliability

- Put a `models` fallback list on **every** chat (preferred → cheap-safe).
- Treat `No endpoints found` and provider-error-in-200 as routine; recover via fallback/retry.
- Let the server handle `429`/`5xx` retries; don't hand-roll tight retry loops.
- Use `provider` routing prefs to avoid flaky providers or pin to cheapest.

## Attribution

- Set `OPENROUTER_REFERER` (`HTTP-Referer`) and `OPENROUTER_TITLE` (`X-Title`) so usage is attributed on OpenRouter rankings.
- These are public attribution headers — never encode secrets in them, and they don't affect billing/routing.

## Security

- **Never expose the `sk-or-` key** in output, logs, configs, or screenshots. The server redacts it; you must too.
- Use a **per-app, credit-capped** key from <https://openrouter.ai/keys>.
- Keep secret-bearing config out of version control; use `your_api_key` in shared files.
- Rotate the key if it may have leaked.
- Avoid `LOG_LEVEL=debug` in shared environments.

## Reporting

- Cite the **model id that actually ran** (read `model` from the response under fallback) and the **usage tokens**.
- Make runs auditable: log model id, tokens, and (when needed) `total_cost` from `/generation`.

---

## Do / Don't

| Do | Don't |
|----|-------|
| Default to cheap/`:free` | Use frontier models by reflex |
| Set `max_tokens` | Leave output uncapped |
| Add `models` fallback | Rely on a single model |
| Check budget first | Run large batches blindly |
| Discover ids live | Hardcode stale ids |
| Cite model + tokens | Hide which model ran |
| Keep the key secret | Print or commit `sk-or-...` |

See [SKILL.md](../SKILL.md) and the recipes folder.

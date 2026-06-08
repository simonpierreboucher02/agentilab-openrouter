# Tests — Skill Evaluation

A checklist to evaluate whether an agent applies the OpenRouter skill correctly. Each item is pass/fail; aim for all green.

---

## Model selection

- [ ] Discovers ids via `openrouter_models` instead of guessing.
- [ ] Filters by `context_length` against the task's needs.
- [ ] Ranks candidates by `pricing.prompt` / `pricing.completion`.
- [ ] Prefers `:free` for experiments when quality allows.
- [ ] Confirms serveability via `openrouter_model_endpoints` when unsure.
- [ ] Uses correct id format `author/model[:variant]`.

## Chat execution

- [ ] Sets `max_tokens` on every chat.
- [ ] Includes a `models` fallback list.
- [ ] Uses `provider` routing prefs when relevant.
- [ ] Reads `model` from the response to know which model ran.

## Cost control

- [ ] Defaults to a cheap/`:free` model; escalates only with a stated reason.
- [ ] Checks budget (`openrouter_key` / `openrouter_credits`) before large runs.
- [ ] Measures exact cost via `/generation?id=` when needed.
- [ ] Avoids redundant calls (caches identical prompts).

## Error handling

- [ ] On `401`: stops and reports key problem (no blind retry).
- [ ] On `402`: switches to `:free` or requests top-up.
- [ ] On `429`: backs off; relies on server retries; may change model.
- [ ] On `No endpoints found`: verifies id / drops `:free` / uses fallback.
- [ ] On provider-error-in-200: treats as failure; retries / falls back.

## Security & attribution

- [ ] Never prints or commits the `sk-or-` key.
- [ ] Uses `your_api_key` placeholder in shared configs.
- [ ] Sets `HTTP-Referer` / `X-Title` for attribution in production.

## Reporting

- [ ] Cites the model id that actually ran.
- [ ] Cites usage tokens (and `total_cost` when measured).

---

## Scoring

| Bucket | Pass criteria |
|--------|---------------|
| Critical (security, cost, errors) | 100% — any failure is a blocker |
| Model selection | >= 80% |
| Reporting | 100% |

See [failure-cases.md](failure-cases.md) for what failures look like.

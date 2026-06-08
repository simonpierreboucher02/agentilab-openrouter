# 08 — Troubleshooting

Symptom-by-symptom fixes for the OpenRouter MCP server.

---

## `No endpoints found for model`

**Meaning.** No provider currently serves the model id you requested — often a typo, a stale id, or a `:free` variant that has no available endpoint right now.

**Fixes:**

1. Verify the exact id with `openrouter_models` (search the catalog).
2. Inspect providers with `openrouter_model_endpoints` (`author` + `slug`). If the list is empty, the model is unavailable.
3. If you used a `:free` suffix, try **without** it (the paid variant may be available), or pick a different free model.
4. Add a **fallback `models` list** so OpenRouter routes elsewhere automatically:

```json
{
  "model": "moonshotai/kimi-k2.6:free",
  "models": ["openai/gpt-4o-mini", "anthropic/claude-3.5-haiku"],
  "messages": [ { "role": "user", "content": "..." } ],
  "max_tokens": 200
}
```

---

## `Provider returned error` (200 body with `{"error":...}`)

**Meaning.** OpenRouter routed your request to an upstream provider that failed mid-request. The HTTP status may be `200`, but the body carries an error — the server **treats this as a failure**.

**Fixes:**

1. **Retry** — the failure may be transient.
2. Add a **fallback `models` list** so a different model/provider serves the request.
3. Use `provider` routing preferences to avoid a flaky provider.

---

## `401` Unauthorized

**Meaning.** Missing or invalid `OPENROUTER_API_KEY`.

**Fixes:**

1. Confirm the env var is set in the MCP client's `env` block (or the launch environment).
2. Confirm the value is a valid key (`sk-or-v1-...`) from <https://openrouter.ai/keys>.
3. Confirm the key has not been revoked. If unsure, create a fresh key.
4. Restart the MCP client so it picks up the new env.

---

## `402` Insufficient credits

**Meaning.** The key/account has no remaining credit for paid models.

**Fixes:**

1. Check budget with `openrouter_key` (`limit_remaining`) and `openrouter_credits` (`total_credits` vs `total_usage`).
2. **Switch to a `:free` model** (e.g. `moonshotai/kimi-k2.6:free`) to keep working at $0.
3. Top up at <https://openrouter.ai/credits>, or raise the key's limit in the dashboard.

---

## `429` Rate limited

**Meaning.** Too many requests in a window (account, key, or upstream provider limit).

**Fixes:**

1. The server **auto-retries** with exponential backoff (`OPENROUTER_MAX_RETRIES`). Let it run.
2. If it still fails, **slow your request rate** or batch less aggressively.
3. **Switch models/providers** via a `models` fallback list — limits are often per-provider.
4. `:free` models tend to have stricter rate limits; a cheap paid model may be more reliable under load.

---

## Other quick checks

| Symptom | Check |
|---------|-------|
| Tools don't appear in client | Server path in `args` is correct (absolute); client restarted |
| Hangs / timeouts | Raise `OPENROUTER_TIMEOUT_MS`; check network to `openrouter.ai` |
| Cost higher than expected | Confirm `max_tokens` set; verify which model actually ran (read `model` from response under fallback) |
| Key leaking into logs | Should not happen — server redacts `sk-or-`; avoid pasting the key elsewhere |
| Wrong provider serving model | Use `provider` routing prefs; inspect with `openrouter_model_endpoints` |

---

## Diagnostic toolkit

| Question | Tool |
|----------|------|
| Is my key valid + funded? | `openrouter_key` |
| What's my total spend? | `openrouter_credits` |
| Does this model exist / who serves it? | `openrouter_models`, `openrouter_model_endpoints` |
| What did that exact call cost? | `openrouter_request` → `/generation?id=<gen-id>` |

See [Error Handling](05-error-handling.md) for the full reaction matrix.

> Verification needed: confirm error strings and limits with <https://openrouter.ai/docs>.

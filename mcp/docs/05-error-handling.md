# 05 — Error Handling

The OpenRouter MCP server normalizes failures into a consistent, typed error envelope and handles transient problems automatically. This page explains every failure mode and how an agent should react.

---

## Error envelope

All errors surface in this shape:

```json
{ "error": { "message": "Insufficient credits", "code": 402 } }
```

| Field | Meaning |
|-------|---------|
| `message` | Human-readable cause (with any `sk-or-` token redacted) |
| `code` | HTTP-style status or provider error code |

---

## The "error-in-200" case (provider routing errors)

OpenRouter routes your request to an upstream provider. Sometimes the HTTP status is **`200 OK`** but the body contains an error object because the *provider* failed mid-route:

```json
{ "error": { "message": "Provider returned error", "code": 500 } }
```

> The server **detects this**: a `200` response whose body carries `{"error":...}` is treated as a **failure**, not a success. This prevents the agent from mistaking a routing failure for a valid completion.

**Agent reaction:** retry, or re-issue the call with a fallback `models` list so OpenRouter routes to a different model/provider.

---

## Status codes

| Code | Meaning | Server behavior | Agent reaction |
|------|---------|-----------------|----------------|
| `401` | Missing/invalid API key | Surfaced immediately (not retried) | Stop. Fix `OPENROUTER_API_KEY` (see [Installation](01-installation.md)). |
| `402` | Insufficient credits | Surfaced immediately (not retried) | Top up credits, or switch to a `:free` model. |
| `429` | Rate limited | **Retried** with exponential backoff (up to `OPENROUTER_MAX_RETRIES`) | If still failing, slow down or change model. |
| `5xx` | Upstream/server error | **Retried** with backoff | If exhausted, add fallback `models` or retry later. |
| `No endpoints found for model` | Bad id, or no provider serves it | Surfaced | Verify id via `openrouter_models`; drop `:free`; add fallback. |
| `200` + `{"error":...}` | Provider routing failure | Treated as error | Retry or use fallback `models`. |

---

## Automatic robustness

The server applies these without agent involvement:

- **Validation** — bad arguments fail fast with a clear message before any network call.
- **Retry** — `429` and `5xx` are retried with exponential backoff, up to `OPENROUTER_MAX_RETRIES` (default `3`).
- **Timeout** — each request is bounded by `OPENROUTER_TIMEOUT_MS` (default `60000`); a timeout becomes a typed error.
- **Redaction** — `sk-or-` tokens are removed from all error messages and logs.
- **Error-in-200 detection** — provider routing errors are surfaced as failures.

> Note: every *successful* retry still bills tokens. Retries help with transient failures, not with cost.

---

## Recommended agent handling

```text
1. Call openrouter_chat.
2. If result contains error.code == 401  -> abort; report key problem.
3. If error.code == 402                  -> switch to a :free model OR ask user to top up.
4. If error.code == 429                  -> let server retries run; if still failing, back off / change model.
5. If "No endpoints found"               -> verify id with openrouter_models / model_endpoints; retry with corrected id or fallback list.
6. If "Provider returned error" (200)    -> retry with a `models` fallback list.
7. On success                            -> cite model id + usage tokens.
```

---

## Fallback as a first-class strategy

The single most effective error mitigation is the `models` fallback list on `openrouter_chat`:

```json
{
  "model": "anthropic/claude-sonnet-4-6",
  "models": ["openai/gpt-4o-mini", "moonshotai/kimi-k2.6:free"],
  "messages": [ { "role": "user", "content": "..." } ],
  "max_tokens": 200
}
```

If the primary model has no endpoint or its provider errors, OpenRouter automatically tries the next id in the list. This turns most `No endpoints found` and `Provider returned error` cases into transparent recoveries.

See [Troubleshooting](08-troubleshooting.md) for symptom-by-symptom fixes.

> Verification needed: confirm error codes and routing semantics with <https://openrouter.ai/docs>.

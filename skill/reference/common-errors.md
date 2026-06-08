# Reference — Common Errors

Error catalog for the OpenRouter MCP server and the correct agent reaction to each. Errors surface as `{"error":{"message","code"}}` with any `sk-or-` token redacted.

---

## Quick table

| Error / code | Cause | Reaction |
|--------------|-------|----------|
| `401` | Missing/invalid `OPENROUTER_API_KEY` | Stop; fix the key. Don't retry blindly. |
| `402` | Insufficient credits | Switch to a `:free` model or top up. |
| `429` | Rate limited | Let server retries run; back off; change model/provider. |
| `No endpoints found for model` | Bad id, or no provider serves it (often `:free`) | Verify id; drop `:free`; add fallback `models`. |
| `Provider returned error` (200 + `{"error":...}`) | Upstream provider failed mid-route | Treat as failure; retry or fall back. |
| `5xx` | Upstream/server error | Server retries with backoff; then fall back. |

---

## `401` — unauthorized

The key is missing, malformed, or revoked. Confirm `OPENROUTER_API_KEY` is set in the MCP env and is a valid `sk-or-v1-...` key from <https://openrouter.ai/keys>. Restart the client after fixing. Do not loop retries — they will all fail.

## `402` — insufficient credits

No remaining credit for paid models. Check with `openrouter_key` (`limit_remaining`) and `openrouter_credits`. Either switch to a `:free` model to keep working at $0, or top up at <https://openrouter.ai/credits>.

## `429` — rate limited

Too many requests. The server auto-retries with exponential backoff (`OPENROUTER_MAX_RETRIES`). If still failing, slow down, batch less, or route to a different model/provider (limits are often per-provider). `:free` models have stricter limits.

## `No endpoints found for model`

No provider currently serves the requested id. Verify the id with `openrouter_models`; inspect providers with `openrouter_model_endpoints`. If you used `:free`, try without it. Best fix: always include a fallback `models` list so OpenRouter routes elsewhere automatically.

## Provider error in a `200` response

OpenRouter may return HTTP `200` with a body like `{"error":{"message":"Provider returned error","code":500}}` when the upstream provider fails. **The server treats this as an error.** Retry, or supply a fallback `models` list so a different provider serves the request.

---

## Decision flow

```text
401 -> fix key, stop
402 -> :free model OR top up
429 -> back off / change model (server already retries)
No endpoints found -> verify id / drop :free / fallback list
Provider returned error (200) -> retry / fallback list
success -> cite model id + usage tokens
```

See the MCP [Error Handling](../../mcp/docs/05-error-handling.md) and [Troubleshooting](../../mcp/docs/08-troubleshooting.md).

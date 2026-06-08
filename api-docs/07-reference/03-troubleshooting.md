# Troubleshooting

## "No endpoints found for <model>"

**Cause:** invalid model id, or no provider can serve it under your constraints.
**Often appears in a 200 body** (error-in-200), not as an HTTP error.

Fixes:
- Verify the id against `GET /models` (must be exact, e.g. `openai/gpt-4o-mini`).
- Remove a too-restrictive `provider.only` / `provider.ignore`.
- Set `provider.allow_fallbacks: true`.
- If using `:free`, the free variant may be temporarily unavailable — try the paid id.

## "Provider returned error"

**Cause:** the upstream provider failed (often transient).
Fixes:
- Retry with exponential backoff.
- Add a `models` fallback array.
- Set `provider.allow_fallbacks: true` to let OpenRouter pick another provider.

## 401 Unauthorized

**Cause:** missing/invalid/revoked key.
Fixes:
- Confirm `OPENROUTER_API_KEY` is set: `echo $OPENROUTER_API_KEY`.
- Ensure the header is `Authorization: Bearer sk-or-v1-...`.
- Regenerate the key on the dashboard if revoked.

## 402 Insufficient credits

**Cause:** balance exhausted, or per-key limit reached.
Fixes:
- Check `GET /credits` and `GET /key`.
- Add credits, raise the per-key limit, or switch to a `:free` model.

## 429 Too Many Requests

**Cause:** rate limit (stricter on `:free` models).
Fixes:
- Respect `Retry-After`; back off with jitter.
- Reduce concurrency; spread load across models.
- Use paid models for high volume.

## 400 Bad Request

**Cause:** malformed body or invalid parameter.
Fixes:
- Validate JSON; ensure `model` and `messages` are present.
- Some params are unsupported by a provider — use `provider.require_parameters: true`.

## Wrong / unexpected model answered

**Cause:** you passed a `models` fallback and the primary failed.
Fixes:
- Inspect `resp.model` to see which served.
- Tighten the chain or pin a provider with `provider.order`.

## Empty or truncated output

**Cause:** `max_tokens` too low, or `finish_reason: "length"`.
Fixes:
- Increase `max_tokens`.
- Check `finish_reason` in the response.

## Tool calls ignored

**Cause:** model/provider doesn't support tools, or `tool_choice` is `none`.
Fixes:
- Use a tool-capable model.
- Set `tool_choice: "auto"` or `"required"`.
- Set `provider.require_parameters: true` to avoid providers that drop `tools`.

## Streaming hangs or no `[DONE]`

**Cause:** intermediary buffering, or client not reading SSE.
Fixes:
- Use `curl -N` to disable buffering.
- Ensure your server forwards `text/event-stream` without buffering.

## Diagnostic checklist

```bash
echo "$OPENROUTER_API_KEY" | head -c 12        # should print sk-or-v1-
curl -s https://openrouter.ai/api/v1/key      -H "Authorization: Bearer $OPENROUTER_API_KEY"
curl -s https://openrouter.ai/api/v1/credits  -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

> Verification needed: confirm current error messages and remedies with <https://openrouter.ai/docs>.

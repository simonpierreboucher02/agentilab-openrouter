# 04 — Security

The OpenRouter MCP server handles a long-lived secret (your `sk-or-v1-...` key) that can spend real money. Treat it accordingly.

---

## The key is money

Your `OPENROUTER_API_KEY` authorizes paid token usage against your account's credits. Anyone who obtains it can spend your balance. Protect it like a credit card number.

---

## Built-in protections

| Protection | What it does |
|------------|--------------|
| **`sk-or-` redaction** | The server scrubs any token matching the `sk-or-` prefix from logs and error messages, so the key never appears in transcripts, stack traces, or debug output. |
| **Env-only key** | The key is read **only** from `OPENROUTER_API_KEY`. It is never accepted as a tool argument, so it cannot leak through call payloads. |
| **Typed errors** | Errors are normalized before surfacing, preventing raw upstream responses (which could echo headers) from leaking secrets. |
| **No key echo** | `openrouter_key` returns the key's *label*, usage, and limits — **not** the key string itself. |

---

## Your responsibilities

1. **Never commit the real key.** Use the placeholder `your_api_key` in any config that lands in version control. Add config files containing secrets to `.gitignore`.
2. **Inject via secret store.** In production, supply `OPENROUTER_API_KEY` from a secrets manager or environment, not a checked-in file.
3. **Scope and cap keys.** Create a dedicated key per app at <https://openrouter.ai/keys> and set a **credit limit** on it. A leaked capped key can do bounded damage.
4. **Rotate on suspicion.** If a key may have leaked (e.g. pasted into a log, screen-shared), revoke it immediately in the OpenRouter dashboard and issue a new one.
5. **Avoid `LOG_LEVEL=debug` in shared environments.** Even with redaction, verbose logs can reveal prompts and other sensitive content.

---

## Data flow and privacy

- Prompts and completions transit OpenRouter to the chosen upstream provider. Sensitive data sent in `messages` is exposed to that provider per OpenRouter's and the provider's data policies.
- Use `provider` routing preferences if you need to constrain which providers see your data.
- The `HTTP-Referer` / `X-Title` attribution headers are public-facing (used for rankings) — do not encode secrets in them.

---

## Network

- All traffic goes to `OPENROUTER_API_BASE_URL` (default `https://openrouter.ai/api/v1`) over HTTPS.
- If you set a custom base URL (proxy/relay), ensure it is also HTTPS and trusted — it will see your key and traffic.

---

## Checklist

- [ ] Real key stored in a secret manager, never in git.
- [ ] Config files with secrets are git-ignored.
- [ ] Per-app key with a credit limit at <https://openrouter.ai/keys>.
- [ ] `LOG_LEVEL` not set to `debug` in production.
- [ ] Rotation plan if a key is exposed.
- [ ] Provider routing reviewed for data-sensitivity needs.

See also: [Configuration](02-configuration.md), [Production Deployment](07-production-deployment.md).

> Verification needed: confirm key-scoping and data-policy details with <https://openrouter.ai/docs>.

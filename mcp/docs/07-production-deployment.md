# 07 — Production Deployment

Running the OpenRouter MCP server reliably and cost-safely in production.

---

## Transport: stdio vs. container

The server speaks MCP over **stdio**. Two common deployment shapes:

### Local stdio (desktop / single-user)

The MCP client (Claude Desktop, Claude Code) launches the server as a child process via `command` + `args`. Simplest setup; the key lives in the client's `env` block.

```json
{
  "mcpServers": {
    "openrouter": {
      "command": "node",
      "args": ["/absolute/path/to/dist/index.js"],
      "env": { "OPENROUTER_API_KEY": "your_api_key" }
    }
  }
}
```

### Containerized stdio (servers / shared hosts)

Package the prebuilt bundle or build output into a container and launch it as the stdio command. Inject the key from the orchestrator's secret store.

```dockerfile
FROM node:20-slim
WORKDIR /app
COPY openrouter.mjs ./
# OPENROUTER_API_KEY supplied at runtime, never baked into the image
ENTRYPOINT ["node", "openrouter.mjs"]
```

```bash
docker run --rm -i \
  -e OPENROUTER_API_KEY="$OPENROUTER_API_KEY" \
  -e OPENROUTER_TITLE="AgentiLab" \
  openrouter-mcp
```

> Use `-i` (interactive) so stdio stays connected. Do **not** bake the key into the image.

---

## Secrets

- Supply `OPENROUTER_API_KEY` from a **secret manager** (Vault, AWS/GCP Secrets Manager, Kubernetes Secret), injected as an env var at launch.
- Never commit the key; use `your_api_key` in any tracked config.
- Use a **dedicated, credit-capped key** per deployment so a leak is bounded.
- Rely on the server's `sk-or-` redaction, and avoid `LOG_LEVEL=debug` in prod.

See [Security](04-security.md).

---

## Attribution: `HTTP-Referer` / `X-Title`

In production, set attribution so your traffic is correctly recognized on OpenRouter rankings:

```json
"env": {
  "OPENROUTER_API_KEY": "your_api_key",
  "OPENROUTER_REFERER": "https://www.agentilab.ai",
  "OPENROUTER_TITLE": "AgentiLab"
}
```

These are public-facing attribution headers only — they don't affect billing or routing.

---

## Cost monitoring

| Mechanism | Tool | Use |
|-----------|------|-----|
| Key budget | `openrouter_key` | `limit`, `usage`, `limit_remaining`, `is_free_tier` per key |
| Account spend | `openrouter_credits` | `total_credits`, `total_usage` |
| Per-call cost | `openrouter_request` → `/generation?id=` | Exact `total_cost` of a specific generation |

Operational practices:

- **Set credit limits** on the key in the OpenRouter dashboard — a hard ceiling no agent can exceed.
- **Poll budget** before large batches; abort if `limit_remaining` is low.
- **Always pass `max_tokens`** in `openrouter_chat` to bound output cost.
- **Default to cheap/`:free` models**; escalate to frontier models only when justified.

---

## Fallback routing in production

Make every chat resilient with a `models` fallback list ordered preferred → cheap-safe:

```json
{
  "model": "anthropic/claude-sonnet-4-6",
  "models": ["openai/gpt-4o-mini", "moonshotai/kimi-k2.6:free"],
  "max_tokens": 400,
  "messages": [ { "role": "user", "content": "..." } ]
}
```

This absorbs provider outages, `No endpoints found`, and provider-error-in-200 cases automatically. Combine with `OPENROUTER_MAX_RETRIES` for transient `429`/`5xx`.

---

## Tuning

| Setting | Production guidance |
|---------|---------------------|
| `OPENROUTER_TIMEOUT_MS` | Raise for large `max_tokens` / slow models (e.g. `120000`) |
| `OPENROUTER_MAX_RETRIES` | `3` is sane; remember retries add latency and still bill on success |
| `LOG_LEVEL` | `info` or `warn` in prod; never `debug` on shared hosts |

---

## Health & readiness

- A successful `openrouter_key` call is a good liveness check (validates key + connectivity).
- Monitor `limit_remaining` and alert before it hits zero (`402`).
- Track `429` frequency; sustained rate limiting may mean you need a different model mix.

See [Configuration](02-configuration.md) and [Error Handling](05-error-handling.md).

> Verification needed: confirm deployment/header details with <https://openrouter.ai/docs>.

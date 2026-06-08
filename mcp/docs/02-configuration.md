# 02 — Configuration

This page covers every environment variable the OpenRouter MCP server reads, and how to configure it per MCP client.

---

## Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OPENROUTER_API_KEY` | **Yes** | — | Your OpenRouter key (`sk-or-v1-...`). Sent as `Authorization: Bearer <key>`. Get one at <https://openrouter.ai/keys>. |
| `OPENROUTER_API_BASE_URL` | No | `https://openrouter.ai/api/v1` | Override the API base URL (proxy, gateway, or self-hosted relay). |
| `OPENROUTER_REFERER` | No | — | Sent as the `HTTP-Referer` header. Used by OpenRouter for **app ranking / attribution** on its public leaderboards. |
| `OPENROUTER_TITLE` | No | `AgentiLab` | Sent as the `X-Title` header. Your app's **display name** in OpenRouter rankings. |
| `OPENROUTER_TIMEOUT_MS` | No | `60000` | Per-request timeout in milliseconds. Increase for slow/large completions. |
| `OPENROUTER_MAX_RETRIES` | No | `3` | Number of automatic retries on `429` and `5xx` responses (exponential backoff). |
| `LOG_LEVEL` | No | `info` | Logging verbosity: `debug`, `info`, `warn`, `error`. `debug` shows request lifecycle (key always redacted). |

---

## Attribution headers: `HTTP-Referer` and `X-Title`

OpenRouter uses two optional headers to attribute traffic to your application and rank apps publicly:

- **`HTTP-Referer`** ← `OPENROUTER_REFERER` — typically your app or site URL.
- **`X-Title`** ← `OPENROUTER_TITLE` — a human-readable app name (defaults to `AgentiLab`).

These are purely for attribution/ranking; they do not affect billing or routing. Set them in production so your usage is correctly attributed.

```json
"env": {
  "OPENROUTER_API_KEY": "your_api_key",
  "OPENROUTER_REFERER": "https://www.agentilab.ai",
  "OPENROUTER_TITLE": "AgentiLab"
}
```

---

## Robustness settings

| Setting | What it controls | Tuning advice |
|---------|------------------|---------------|
| `OPENROUTER_TIMEOUT_MS` | How long a single HTTP call may take | Raise to `120000`+ for large `max_tokens` or slow models; lower for snappy failure detection |
| `OPENROUTER_MAX_RETRIES` | Retries on `429`/`5xx` | `3` is a good default; raise cautiously — each retry costs latency, and successful retries still bill tokens |

The server validates inputs, applies the timeout, retries transient failures with backoff, returns typed errors, **redacts `sk-or-` keys**, and treats a `200` response whose body contains `{"error":...}` (a provider routing failure) as an error. See [Error Handling](05-error-handling.md).

---

## Per-client configuration

### Claude Desktop

`claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "openrouter": {
      "command": "node",
      "args": ["dist/index.js"],
      "env": {
        "OPENROUTER_API_KEY": "your_api_key",
        "OPENROUTER_TITLE": "AgentiLab",
        "OPENROUTER_MAX_RETRIES": "3",
        "OPENROUTER_TIMEOUT_MS": "60000"
      }
    }
  }
}
```

Restart the app after editing.

### Claude Code

Add the server via CLI or config. Conceptually identical: a `command` (`node`), `args` (path to `dist/index.js` or `openrouter.mjs`), and an `env` block carrying `OPENROUTER_API_KEY`.

```bash
claude mcp add openrouter -- node /absolute/path/to/dist/index.js
```

Then set `OPENROUTER_API_KEY` in the environment used to launch Claude Code, or in the MCP entry's `env`.

### Generic MCP host

Any MCP host that supports stdio servers can launch this one:

```jsonc
{
  "command": "node",
  "args": ["/absolute/path/to/dist/index.js"],
  "env": { "OPENROUTER_API_KEY": "your_api_key" }
}
```

---

## Prebuilt vs. source paths

| Install | `command` | `args` |
|---------|-----------|--------|
| Prebuilt bundle | `node` | `["openrouter.mjs"]` (or absolute path) |
| Source build | `node` | `["dist/index.js"]` (or absolute path) |

Prefer **absolute paths** in client config so the server launches regardless of working directory.

---

## Secrets handling

- Inject `OPENROUTER_API_KEY` from your client's secret store or environment — **never** commit the real key.
- In shared/example configs, always use the literal placeholder `your_api_key`.
- The server redacts `sk-or-` tokens from logs, but you are responsible for keeping the config file out of version control.

See [Security](04-security.md) and [Production Deployment](07-production-deployment.md).

> Verification needed: confirm header names and env defaults with <https://openrouter.ai/docs>.

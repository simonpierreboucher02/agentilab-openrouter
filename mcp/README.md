---
title: OpenRouter MCP Server
featured: true
---

# OpenRouter MCP Server

> **One API key. One protocol. 300+ models.**
> The OpenRouter MCP server is a unified gateway that lets any MCP-capable agent (Claude Desktop, Claude Code, and other clients) talk to **300+ large language models** from dozens of providers — OpenAI, Anthropic, Google, Meta, Mistral, Moonshot, DeepSeek, and more — through a single OpenAI-compatible interface, with **automatic routing, fallback, and cost transparency**.

This server speaks the **Model Context Protocol (MCP)** over **stdio**. It wraps the OpenRouter REST API (`https://openrouter.ai/api/v1`) and exposes **6 tools** that an agent can call directly.

---

## What it does

OpenRouter is an aggregation layer in front of hundreds of LLM providers. Instead of integrating each provider's SDK, billing, and quirks, you use **one key** (`sk-or-v1-...`) and **one OpenAI-compatible Chat Completions API** to reach them all. OpenRouter handles provider routing, load balancing, and automatic fallback when a provider is down or rate-limited.

The MCP server brings that gateway *inside your agent*:

- **Chat across any model** — `openai/gpt-4o-mini`, `anthropic/claude-sonnet-4-6`, `moonshotai/kimi-k2.6:free`, and 300+ more, all through one tool.
- **Discover models** — list the live catalog with pricing and context length, then inspect which providers serve a given model and at what price.
- **Track spend** — read your key's usage/limit/remaining and your account credits.
- **Reach anything** — a generic escape hatch tool for any OpenRouter endpoint (e.g. generation stats, completions).

### Key feature

> **ONE key + ONE API for 300+ models across providers, with automatic routing & fallback.**

---

## MCP vs. Skill

This package ships in two complementary forms. Use both together.

| Aspect | **MCP Server** (this doc) | **Agent Skill** |
|--------|---------------------------|-----------------|
| What it is | A running process exposing 6 callable tools over stdio | A markdown knowledge file teaching an agent *how* to use OpenRouter well |
| Provides | Live API access (chat, models, key, credits, generic) | Workflows, model-selection strategy, cost control, error recipes |
| Runtime | Node.js process launched by the MCP client | No process — read by the agent as guidance |
| When | You need the agent to actually call OpenRouter | You want the agent to reason correctly about *which* model, *how cheap*, *what fallback* |
| Location | `content/openrouter/mcp/` | `content/openrouter/skill/` |

The MCP server is the **hands**; the skill is the **playbook**.

---

## The 6 tools

| # | Tool | Arguments | Mapped endpoint | Purpose |
|---|------|-----------|-----------------|---------|
| 1 | `openrouter_chat` | `model`, `messages`, `max_tokens?`, `temperature?`, `top_p?`, `stream?`, `models?`, `provider?` | `POST /chat/completions` | OpenAI-compatible chat across 300+ models, with optional fallback list and routing prefs |
| 2 | `openrouter_models` | *(none)* | `GET /models` | Full model catalog with pricing and context length |
| 3 | `openrouter_model_endpoints` | `author`, `slug` | `GET /models/{author}/{slug}/endpoints` | Providers + per-provider pricing for one model |
| 4 | `openrouter_key` | *(none)* | `GET /key` | Key label, usage, limit, remaining, free-tier status |
| 5 | `openrouter_credits` | *(none)* | `GET /credits` | `total_credits` and `total_usage` for the account |
| 6 | `openrouter_request` | `method?`, `path`, `body?` | *any endpoint* | Generic escape hatch (e.g. `/generation?id=`, `/completions`) |

See [Tools Reference](docs/03-tools-reference.md) for full schemas, output shapes, and example I/O.

---

## Install

Install directly from AgentiLab. **No `git clone` required.**

### Option A — Prebuilt bundle (Node only, fastest)

```bash
curl -fsSL https://www.agentilab.ai/prebuilt/openrouter.mjs -o openrouter.mjs
# Run with: node openrouter.mjs
```

The prebuilt `openrouter.mjs` is a single self-contained ES module. It requires only Node.js (18+) — no install step, no dependencies to resolve.

### Option B — Source install (build from TypeScript)

```bash
curl -fsSL https://www.agentilab.ai/fetch/openrouter/install.sh | bash
```

The installer fetches the TypeScript source, installs dependencies, and builds `dist/index.js`. Full walkthrough in [Installation](docs/01-installation.md).

---

## Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OPENROUTER_API_KEY` | **Yes** | — | Your OpenRouter key (`sk-or-v1-...`). Get one at <https://openrouter.ai/keys> |
| `OPENROUTER_API_BASE_URL` | No | `https://openrouter.ai/api/v1` | API base URL |
| `OPENROUTER_REFERER` | No | — | Sent as `HTTP-Referer` header — used for OpenRouter app ranking/attribution |
| `OPENROUTER_TITLE` | No | `AgentiLab` | Sent as `X-Title` header — your app's display name in OpenRouter rankings |
| `OPENROUTER_TIMEOUT_MS` | No | `60000` | Per-request timeout in milliseconds |
| `OPENROUTER_MAX_RETRIES` | No | `3` | Retry attempts for `429`/`5xx` responses |
| `LOG_LEVEL` | No | `info` | Logging verbosity (`debug`, `info`, `warn`, `error`) |

> Never hardcode your key in source or config that lands in version control. Use the placeholder `your_api_key` and inject the real value via your client's secret store. See [Security](docs/04-security.md).

---

## Claude Desktop config

Add this to your `claude_desktop_config.json` (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "openrouter": {
      "command": "node",
      "args": ["dist/index.js"],
      "env": {
        "OPENROUTER_API_KEY": "your_api_key"
      }
    }
  }
}
```

If you used the prebuilt bundle, point `args` at the `.mjs` file instead:

```json
{
  "mcpServers": {
    "openrouter": {
      "command": "node",
      "args": ["openrouter.mjs"],
      "env": {
        "OPENROUTER_API_KEY": "your_api_key",
        "OPENROUTER_TITLE": "AgentiLab"
      }
    }
  }
}
```

A ready-to-edit copy lives at [`examples/claude-desktop-config.json`](examples/claude-desktop-config.json).

---

## Example tool calls

### Chat (cheap default model)

```json
{
  "name": "openrouter_chat",
  "arguments": {
    "model": "openai/gpt-4o-mini",
    "messages": [
      { "role": "user", "content": "Summarize the MCP protocol in one sentence." }
    ],
    "max_tokens": 120
  }
}
```

**Output (shape):**

```json
{
  "id": "gen-abc123",
  "model": "openai/gpt-4o-mini",
  "choices": [
    {
      "index": 0,
      "message": { "role": "assistant", "content": "The Model Context Protocol is an open standard that lets AI applications connect to external tools and data sources through a uniform interface." },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 18, "completion_tokens": 27, "total_tokens": 45 }
}
```

### Check remaining budget

```json
{ "name": "openrouter_credits", "arguments": {} }
```

```json
{ "data": { "total_credits": 25.0, "total_usage": 3.4172 } }
```

See the [examples folder](examples/) for chat-with-fallback, model discovery, and usage-tracking walkthroughs.

---

## Cost note + free models

> **OpenRouter bills per token.** Each model has its own input/output price (per million tokens) shown in the catalog. Prices vary by orders of magnitude across models and providers.

- Default to a **cheap** model like `openai/gpt-4o-mini` for routine work.
- **Free models** carry a `:free` suffix, e.g. `moonshotai/kimi-k2.6:free`. These cost **$0** (subject to rate limits) — ideal for experiments and high-volume drafting.
- Always set `max_tokens` to cap output cost.
- Monitor spend with `openrouter_credits` and `openrouter_key`.

---

## Model-id format

Model identifiers are `author/model[:variant]`:

| Example | Meaning |
|---------|---------|
| `openai/gpt-4o-mini` | OpenAI's GPT-4o mini |
| `anthropic/claude-sonnet-4-6` | Anthropic Claude Sonnet 4.6 |
| `moonshotai/kimi-k2.6:free` | Moonshot Kimi K2.6, free tier (`:free`) |

The `:free` suffix selects the no-cost variant. Use `openrouter_models` to fetch the live catalog and `openrouter_model_endpoints` to see which providers serve a model.

---

## Security — key redaction

The server treats your `sk-or-v1-...` key as a secret:

- It **redacts** any `sk-or-` token from logs and error messages, so the key never leaks into transcripts.
- The key is read only from the `OPENROUTER_API_KEY` environment variable — never logged in full.

Details in [Security](docs/04-security.md).

---

## Troubleshooting (quick)

| Symptom | Likely cause | Fix |
|---------|-------------|-----|
| `No endpoints found for model` | Wrong model id, or no provider currently serves it (esp. a `:free` variant) | Verify the id with `openrouter_models`; drop or change the `:free` suffix; supply a fallback `models` list |
| `Provider returned error` (200 body with `{"error":...}`) | The routed upstream provider failed mid-request | The server surfaces this as an error — retry or add fallback `models` |
| `401` unauthorized | Missing/invalid `OPENROUTER_API_KEY` | Set a valid key from <https://openrouter.ai/keys> |
| `402` insufficient credits | Account/key out of credit | Top up, or switch to a `:free` model |
| `429` rate limited | Too many requests | The server retries with backoff; reduce rate or change model |

Full guide: [Troubleshooting](docs/08-troubleshooting.md).

---

## Documentation map

- [01 — Installation](docs/01-installation.md)
- [02 — Configuration](docs/02-configuration.md)
- [03 — Tools Reference](docs/03-tools-reference.md) *(featured)*
- [04 — Security](docs/04-security.md)
- [05 — Error Handling](docs/05-error-handling.md)
- [06 — Agent Usage](docs/06-agent-usage.md)
- [07 — Production Deployment](docs/07-production-deployment.md)
- [08 — Troubleshooting](docs/08-troubleshooting.md)
- Examples: [chat](examples/chat-example.md) · [model discovery](examples/model-discovery-example.md) · [usage tracking](examples/usage-tracking-example.md)

> Verification needed: confirm exact response field names and current model ids with <https://openrouter.ai/docs>.

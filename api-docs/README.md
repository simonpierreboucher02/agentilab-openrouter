# OpenRouter API Documentation

> **FEATURED** — Start here.

OpenRouter is a **unified API gateway** to 300+ large language models from many providers (OpenAI, Anthropic, Google, Meta, Mistral, DeepSeek, and more) behind **one API key** and **one OpenAI-compatible schema**. Instead of integrating each provider separately, you call a single endpoint and pick the model with a string id like `openai/gpt-4o-mini` or `anthropic/claude-sonnet-4-6`.

This documentation is part of **AgentiLab** and is written for building real applications and agents: every example is runnable, reads the API key from the environment, handles errors (including the OpenRouter-specific "error inside a 200 response"), and emphasizes **cost awareness**.

---

## Why OpenRouter

- **One key, 300+ models** across every major provider.
- **OpenAI-compatible** — works as a drop-in with the official OpenAI SDKs by changing only `base_url` + `api_key`.
- **Automatic routing & fallback** — supply a `models` fallback array and/or `provider` preferences; OpenRouter routes around outages.
- **Unified billing** — pay OpenRouter credits once; track spend with `/credits` and `/key`.
- **Free models** — many models offer a `:free` variant for zero-cost experimentation.
- **BYOK** — bring your own provider keys if you prefer.

---

## Base URL & Auth

| Item | Value |
|------|-------|
| Base URL | `https://openrouter.ai/api/v1` |
| Auth header | `Authorization: Bearer <OPENROUTER_API_KEY>` |
| Key format | `sk-or-v1-...` |
| Content type | `application/json` |
| Optional | `HTTP-Referer: <your-site-url>` and `X-Title: <your-app-name>` — rank your app on openrouter.ai |

---

## Quickstart

### 1. OpenAI SDK pointed at OpenRouter (Python)

```python
import os
from openai import OpenAI

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.environ["OPENROUTER_API_KEY"],
)

resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "Say hello from OpenRouter."}],
    max_tokens=64,
    extra_headers={
        "HTTP-Referer": "https://agentilab.example",
        "X-Title": "AgentiLab",
    },
)
print(resp.choices[0].message.content)
```

### 2. Raw curl chat

```bash
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -H "HTTP-Referer: https://agentilab.example" \
  -H "X-Title: AgentiLab" \
  -d '{
    "model": "openai/gpt-4o-mini",
    "messages": [{"role": "user", "content": "Say hello from OpenRouter."}],
    "max_tokens": 64
  }'
```

### 3. List models

```bash
curl https://openrouter.ai/api/v1/models \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" | head -c 2000
```

---

## Model id format

Model ids are `author/model`, optionally with a `:free` (or other) suffix:

| Example | Notes |
|---------|-------|
| `openai/gpt-4o-mini` | Cheap default used throughout this doc |
| `anthropic/claude-sonnet-4-6` | Anthropic via OpenRouter |
| `google/gemini-2.0-flash-001` | Google |
| `meta-llama/llama-3.3-70b-instruct` | Meta |
| `deepseek/deepseek-chat` | DeepSeek |
| `mistralai/mistral-large` | Mistral |
| `meta-llama/llama-3.3-70b-instruct:free` | Free-tier variant |

**Free vs paid:** Add `:free` to use a zero-cost variant where available. Free variants have tighter rate limits and may be slower or have smaller context. Paid models bill against your OpenRouter credits at the per-token pricing returned by `/models`.

---

## Folder map

| Folder | Contents |
|--------|----------|
| `00-overview/` | What OpenRouter is, use cases, API design/auth, models & routing, comparisons |
| `01-getting-started/` | Account & key, authentication, first request, env vars, credits & cost |
| `02-api-reference/` | Chat completions, models, completions, key/credits, generation stats, provider routing, params, errors, full endpoint catalog |
| `03-code-examples/` | curl, Python, JavaScript, TypeScript, OpenAI SDK compatibility, Node/Express backend |
| `04-agent-integrations/` | LLM agent tool, tool calling, fallback/routing, MCP server, RAG |
| `05-production-patterns/` | Cost control, rate limits/retries, fallback/reliability, security/keys |
| `06-recipes/` | Simple chat, cheapest-model router, fallback chain, track spend, multi-provider compare |
| `07-reference/` | Glossary, FAQ, troubleshooting, popular models, links |

---

## Agent-fetch note (AgentiLab)

This documentation set is designed to be fetched and used by agents:

- **`/fetch`** — agents can pull any file in this tree directly.
- **`install.sh`** — bootstrap helper for the bundled MCP server (see `04-agent-integrations/04-mcp-server-integration.md`).
- **Prebuilt** — the MCP server ships prebuilt so agents can run it without a toolchain.

The bundled MCP server exposes 6 tools: `openrouter_chat`, `openrouter_models`, `openrouter_model_endpoints`, `openrouter_key`, `openrouter_credits`, `openrouter_request`. It reads `OPENROUTER_API_KEY` from the environment.

---

## Disclaimer

This is community documentation for AgentiLab. OpenRouter's API evolves; always confirm details against the official docs at <https://openrouter.ai/docs>. Pricing, model availability, and rate limits change frequently. Items marked **Verification needed** should be confirmed against the official docs before relying on them in production.

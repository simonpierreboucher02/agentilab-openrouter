---
title: Tools Reference
featured: true
---

# 03 — Tools Reference

The OpenRouter MCP server exposes **6 tools**. Each maps to an OpenRouter REST endpoint under the base `https://openrouter.ai/api/v1`. All requests authenticate with `Authorization: Bearer <OPENROUTER_API_KEY>` and may include `HTTP-Referer` / `X-Title` headers.

| # | Tool | Mapped endpoint |
|---|------|-----------------|
| 1 | [`openrouter_chat`](#1-openrouter_chat) | `POST /chat/completions` |
| 2 | [`openrouter_models`](#2-openrouter_models) | `GET /models` |
| 3 | [`openrouter_model_endpoints`](#3-openrouter_model_endpoints) | `GET /models/{author}/{slug}/endpoints` |
| 4 | [`openrouter_key`](#4-openrouter_key) | `GET /key` |
| 5 | [`openrouter_credits`](#5-openrouter_credits) | `GET /credits` |
| 6 | [`openrouter_request`](#6-openrouter_request) | *any endpoint* |

---

## 1. `openrouter_chat`

**Description.** Send an OpenAI-compatible chat completion request to any of the 300+ models. Supports automatic fallback (`models`) and provider routing preferences (`provider`).

**When to use.** Any time you want the agent to *generate* text from a model — the primary tool.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | string | **Yes** | Model id, e.g. `openai/gpt-4o-mini`, `anthropic/claude-sonnet-4-6`, `moonshotai/kimi-k2.6:free` |
| `messages` | array | **Yes** | OpenAI chat messages: `[{ "role": "user"|"system"|"assistant", "content": "..." }]` |
| `max_tokens` | number | No | Cap on output tokens (controls cost) |
| `temperature` | number | No | Sampling temperature (0–2) |
| `top_p` | number | No | Nucleus sampling |
| `stream` | boolean | No | Stream tokens (default `false`) |
| `models` | string[] | No | **Fallback list** — tried in order if the primary `model` fails / has no endpoint |
| `provider` | object | No | Provider **routing preferences** (e.g. order, allow/deny, sorting) |

**Output shape** (OpenAI-compatible):

```json
{
  "id": "gen-...",
  "model": "openai/gpt-4o-mini",
  "choices": [
    {
      "index": 0,
      "message": { "role": "assistant", "content": "..." },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0 }
}
```

**Example input:**

```json
{
  "name": "openrouter_chat",
  "arguments": {
    "model": "openai/gpt-4o-mini",
    "messages": [
      { "role": "system", "content": "You are concise." },
      { "role": "user", "content": "Name three uses of MCP." }
    ],
    "max_tokens": 150,
    "temperature": 0.3,
    "models": ["anthropic/claude-3.5-haiku", "moonshotai/kimi-k2.6:free"]
  }
}
```

**Example output:**

```json
{
  "id": "gen-7f1c",
  "model": "openai/gpt-4o-mini",
  "choices": [
    { "index": 0, "message": { "role": "assistant", "content": "1) Tool access for agents. 2) Connecting LLMs to data sources. 3) Standardizing app-to-model integration." }, "finish_reason": "stop" }
  ],
  "usage": { "prompt_tokens": 22, "completion_tokens": 31, "total_tokens": 53 }
}
```

**Common errors:** `401` (bad key), `402` (no credits), `429` (rate limit), `No endpoints found for model` (bad id / no provider), `Provider returned error` (upstream failure surfaced even on a `200` body).

---

## 2. `openrouter_models`

**Description.** Fetch the full live model catalog with pricing and context length.

**When to use.** To discover available models, compare prices, or pick by context window before calling `openrouter_chat`.

**Input schema:** *(none)*

**Output shape:**

```json
{
  "data": [
    {
      "id": "openai/gpt-4o-mini",
      "name": "OpenAI: GPT-4o-mini",
      "context_length": 128000,
      "pricing": { "prompt": "0.00000015", "completion": "0.0000006" }
    }
  ]
}
```

**Example input:**

```json
{ "name": "openrouter_models", "arguments": {} }
```

**Common errors:** `401` (bad key). Rarely `429`.

---

## 3. `openrouter_model_endpoints`

**Description.** List the providers that serve a single model, with each provider's pricing and limits.

**When to use.** After picking a model id, to see *which providers* host it and at *what price* — and to confirm endpoints exist (avoids `No endpoints found`).

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `author` | string | **Yes** | The author segment of the id (e.g. `openai`) |
| `slug` | string | **Yes** | The model segment (e.g. `gpt-4o-mini`) |

**Output shape:**

```json
{
  "data": {
    "id": "openai/gpt-4o-mini",
    "endpoints": [
      { "provider_name": "OpenAI", "context_length": 128000, "pricing": { "prompt": "0.00000015", "completion": "0.0000006" } }
    ]
  }
}
```

**Example input:**

```json
{ "name": "openrouter_model_endpoints", "arguments": { "author": "openai", "slug": "gpt-4o-mini" } }
```

**Common errors:** `No endpoints found for model` (no provider currently serves it), `404` (unknown author/slug), `401`.

---

## 4. `openrouter_key`

**Description.** Inspect the API key currently in use: its label, usage so far, spending limit, remaining balance, and whether it is free-tier.

**When to use.** Before/after expensive runs to confirm budget; for cost monitoring.

**Input schema:** *(none)*

**Output shape:**

```json
{
  "data": {
    "label": "agentilab-mcp",
    "usage": 3.4172,
    "limit": 25.0,
    "limit_remaining": 21.5828,
    "is_free_tier": false
  }
}
```

**Example input:**

```json
{ "name": "openrouter_key", "arguments": {} }
```

**Common errors:** `401` (bad key).

---

## 5. `openrouter_credits`

**Description.** Read account-level credits and total usage.

**When to use.** To check overall spend vs. credits independent of a single key.

**Input schema:** *(none)*

**Output shape:**

```json
{ "data": { "total_credits": 25.0, "total_usage": 3.4172 } }
```

**Example input:**

```json
{ "name": "openrouter_credits", "arguments": {} }
```

**Common errors:** `401` (bad key).

---

## 6. `openrouter_request` (generic escape hatch)

**Description.** Call **any** OpenRouter endpoint not covered by the dedicated tools. The server prepends the base URL, attaches auth + attribution headers, and applies the same robustness (timeout, retries, redaction, error-in-200 detection).

**When to use.** For endpoints like `/generation?id=` (per-generation stats and exact cost), the raw `/completions` (text) endpoint, or any future endpoint.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `method` | string | No | HTTP method, default `GET` |
| `path` | string | **Yes** | Endpoint path relative to base, e.g. `/generation?id=gen-...` |
| `body` | object | No | JSON request body (for `POST`/`PUT`) |

**Output shape:** the raw JSON returned by the endpoint.

### Example A — generation stats (exact cost of a prior call)

```json
{
  "name": "openrouter_request",
  "arguments": { "method": "GET", "path": "/generation?id=gen-7f1c" }
}
```

```json
{
  "data": {
    "id": "gen-7f1c",
    "model": "openai/gpt-4o-mini",
    "tokens_prompt": 22,
    "tokens_completion": 31,
    "total_cost": 0.0000219,
    "provider_name": "OpenAI"
  }
}
```

### Example B — raw text completions endpoint

```json
{
  "name": "openrouter_request",
  "arguments": {
    "method": "POST",
    "path": "/completions",
    "body": {
      "model": "openai/gpt-4o-mini",
      "prompt": "Once upon a time",
      "max_tokens": 40
    }
  }
}
```

### Example C — list models via the generic tool

```json
{
  "name": "openrouter_request",
  "arguments": { "method": "GET", "path": "/models" }
}
```

**Common errors:** mirrors the underlying endpoint — `401`, `402`, `404`, `429`, and provider-error-in-200.

---

## Error envelope (all tools)

Errors surface in the shape:

```json
{ "error": { "message": "Insufficient credits", "code": 402 } }
```

| Code | Meaning |
|------|---------|
| `401` | Missing/invalid API key |
| `402` | Insufficient credits |
| `429` | Rate limited (server retries with backoff) |
| (200 + `error`) | Provider routing error — treated as an error by the server |

See [Error Handling](05-error-handling.md).

> Verification needed: confirm exact field names per endpoint with <https://openrouter.ai/docs>.

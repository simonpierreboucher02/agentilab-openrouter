# Reference — Endpoints (the 6 tools)

The OpenRouter MCP server exposes 6 tools, each mapping to an OpenRouter REST endpoint under `https://openrouter.ai/api/v1`. For full schemas and example I/O, see the MCP [Tools Reference](../../mcp/docs/03-tools-reference.md).

---

| Tool | Args | Endpoint | Use |
|------|------|----------|-----|
| `openrouter_chat` | `model`, `messages`, `max_tokens?`, `temperature?`, `top_p?`, `stream?`, `models?`, `provider?` | `POST /chat/completions` | Generate text (primary tool) |
| `openrouter_models` | — | `GET /models` | List catalog (price, context length) |
| `openrouter_model_endpoints` | `author`, `slug` | `GET /models/{author}/{slug}/endpoints` | Providers + pricing for one model |
| `openrouter_key` | — | `GET /key` | Key label, usage, limit, remaining, free-tier |
| `openrouter_credits` | — | `GET /credits` | `total_credits`, `total_usage` |
| `openrouter_request` | `method?`, `path`, `body?` | any endpoint | Generic escape hatch |

---

## `openrouter_chat`

The workhorse. OpenAI-compatible. Pass `model`, `messages`, and `max_tokens`. Add `models` for fallback and `provider` for routing. Returns `id`, `model`, `choices[].message`, and `usage`.

## `openrouter_models` / `openrouter_model_endpoints`

Discovery pair. List the catalog, then drill into a model's providers/pricing. Split an id into `author`/`slug` for the endpoints call.

## `openrouter_key` / `openrouter_credits`

Budget pair. `openrouter_key` is per-key (usage/limit/remaining/free-tier); `openrouter_credits` is account-level (credits vs usage).

## `openrouter_request` (generic)

Call any endpoint not covered above. Common uses:

- `GET /generation?id=<gen-id>` — exact cost of a prior generation.
- `POST /completions` — raw text completions.
- Any future endpoint.

```json
{ "name": "openrouter_request", "arguments": { "method": "GET", "path": "/generation?id=gen-9a2f" } }
```

---

## Pointer to API docs

For authoritative request/response shapes, parameters, and new endpoints, see the official API docs.

> Verification needed: confirm endpoint paths and fields with <https://openrouter.ai/docs>.

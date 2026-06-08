# Reference — Models

How OpenRouter model ids work, free vs paid, how to discover models via the API, and popular ids by provider.

---

## Model id format

Ids are `author/model[:variant]`:

```
openai/gpt-4o-mini
anthropic/claude-sonnet-4-6
moonshotai/kimi-k2.6:free
```

| Segment | Meaning |
|---------|---------|
| `author` | The provider/organization (e.g. `openai`, `anthropic`, `moonshotai`) |
| `model` | The model slug (e.g. `gpt-4o-mini`) |
| `:variant` | Optional variant — most importantly `:free` for the no-cost tier |

For `openrouter_model_endpoints`, split the id: `author = "openai"`, `slug = "gpt-4o-mini"`.

---

## Free vs paid

| | Paid | Free (`:free`) |
|--|------|----------------|
| Cost | Per-token (see `pricing`) | `$0` |
| Rate limits | Looser | Stricter |
| Use for | Production, quality-critical | Experiments, drafts, high-volume |
| Availability | Generally stable | May have no endpoint at busy times |

Append `:free` to select the free variant when one exists. If a `:free` model returns `No endpoints found`, drop the suffix or add a fallback list.

---

## Discover models via the API

**List the catalog** with `openrouter_models`:

```json
{ "name": "openrouter_models", "arguments": {} }
```

Each entry includes:

- `id` — the model id to pass to `openrouter_chat`.
- `pricing.prompt` / `pricing.completion` — per-token prices (strings; `"0"` = free).
- `context_length` — max combined input+output window.

**Rank** candidates by price, **filter** by required `context_length`, then **confirm providers** with `openrouter_model_endpoints`:

```json
{ "name": "openrouter_model_endpoints", "arguments": { "author": "openai", "slug": "gpt-4o-mini" } }
```

A non-empty `endpoints` list means the model is serveable.

> Always discover from the live catalog. Ids and pricing change; do not hardcode them long-term.

---

## Popular ids by provider (examples)

> These are illustrative. Confirm exact, current ids with `openrouter_models`.

| Provider | Example id | Notes |
|----------|-----------|-------|
| OpenAI | `openai/gpt-4o-mini` | Recommended cheap default |
| OpenAI | `openai/gpt-4o` | Higher quality, higher cost |
| Anthropic | `anthropic/claude-sonnet-4-6` | Strong frontier model |
| Anthropic | `anthropic/claude-3.5-haiku` | Fast, inexpensive |
| Moonshot | `moonshotai/kimi-k2.6:free` | Free tier, large context |
| Google | `google/gemini-2.0-flash` | Fast, multimodal |
| Meta | `meta-llama/llama-3.3-70b-instruct` | Open-weight |
| Mistral | `mistralai/mistral-small` | Inexpensive |
| DeepSeek | `deepseek/deepseek-chat` | Cost-effective |

---

## Choosing

| Need | Pick |
|------|------|
| Cheapest possible | A `:free` model |
| Cheap + reliable | `openai/gpt-4o-mini` |
| Long context | Sort catalog by `context_length` |
| Top quality | `anthropic/claude-sonnet-4-6` or similar frontier model |

See [best-practices.md](best-practices.md) and [parameters.md](parameters.md).

> Verification needed: confirm current ids and pricing with <https://openrouter.ai/docs>.

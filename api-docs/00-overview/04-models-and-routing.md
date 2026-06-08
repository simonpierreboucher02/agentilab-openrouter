# Models and Routing

## Model id format

Every model is identified by `author/model`, optionally with a suffix:

```
openai/gpt-4o-mini
anthropic/claude-sonnet-4-6
google/gemini-2.0-flash-001
meta-llama/llama-3.3-70b-instruct
deepseek/deepseek-chat
mistralai/mistral-large
```

### The `:free` suffix

Many models expose a zero-cost variant:

```
meta-llama/llama-3.3-70b-instruct:free
deepseek/deepseek-chat:free
```

Free variants have **tighter rate limits**, may use shared capacity, and can have smaller context windows. Great for prototyping; verify suitability before production.

Discover all ids and their pricing with `GET /models` (see `02-api-reference/02-models.md`).

## Fallback with `models`

Supply an ordered array; OpenRouter tries each until one succeeds.

```json
{
  "model": "openai/gpt-4o-mini",
  "models": ["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6", "google/gemini-2.0-flash-001"],
  "messages": [{"role": "user", "content": "Hello"}]
}
```

If `models` is present, the top-level `model` is effectively the first preference. This is the simplest resilience mechanism.

## Provider routing with `provider`

The `provider` object controls which upstream provider serves a model and in what order.

```json
{
  "model": "meta-llama/llama-3.3-70b-instruct",
  "provider": {
    "order": ["Together", "DeepInfra"],
    "allow_fallbacks": true,
    "sort": "price"
  },
  "messages": [{"role": "user", "content": "Hello"}]
}
```

Common `provider` keys (verify exact names against docs):

| Key | Purpose |
|-----|---------|
| `order` | Preferred provider order |
| `allow_fallbacks` | Allow other providers if preferred fail |
| `sort` | `price`, `throughput`, or `latency` |
| `only` / `ignore` | Allow-list / deny-list providers |
| `require_parameters` | Only use providers supporting your params |
| `data_collection` | Restrict to providers with a given data policy |

See `02-api-reference/06-provider-routing.md` for full details.

## Transforms

`transforms` applies prompt-level processing. The best known is **middle-out**, which compresses the middle of an over-long prompt to fit a model's context window:

```json
{ "model": "openai/gpt-4o-mini", "transforms": ["middle-out"], "messages": [ ... ] }
```

## Routing decision flow

```mermaid
flowchart TD
    A[Request with model + optional models/provider] --> B{model available?}
    B -- yes --> C[Apply provider prefs/order]
    B -- no --> D{models fallback present?}
    D -- yes --> E[Try next model in array]
    D -- no --> F[Return error: No endpoints found]
    C --> G{provider succeeds?}
    G -- yes --> H[Return normalized response]
    G -- no, allow_fallbacks --> I[Try next provider]
    I --> G
```

> Verification needed: confirm exact `provider` field names and `transforms` options with <https://openrouter.ai/docs>.

# Provider Routing

A single model id (e.g. `meta-llama/llama-3.3-70b-instruct`) may be served by multiple upstream providers. The `provider` object in a chat/completions request controls which provider serves the request and in what order.

## The `provider` object

```json
{
  "model": "meta-llama/llama-3.3-70b-instruct",
  "messages": [{"role": "user", "content": "Hello"}],
  "provider": {
    "order": ["Together", "DeepInfra"],
    "allow_fallbacks": true,
    "sort": "price",
    "only": ["Together", "DeepInfra"],
    "ignore": ["SomeProvider"],
    "require_parameters": true,
    "data_collection": "deny"
  }
}
```

| Key | Type | Purpose |
|-----|------|---------|
| `order` | array | Preferred provider order to try first |
| `allow_fallbacks` | bool | If preferred providers fail, allow others |
| `sort` | string | `price`, `throughput`, or `latency` |
| `only` | array | Allow-list: only use these providers |
| `ignore` | array | Deny-list: never use these providers |
| `require_parameters` | bool | Only route to providers that support all requested params |
| `data_collection` | string | `allow` / `deny` — restrict by data-retention policy |

## Fallback model array vs provider routing

These are complementary:

- **`models`** — fallback across *different models*.
- **`provider`** — choose among providers for *one model*.

Combine them:

```json
{
  "model": "meta-llama/llama-3.3-70b-instruct",
  "models": ["meta-llama/llama-3.3-70b-instruct", "openai/gpt-4o-mini"],
  "provider": {"sort": "price", "allow_fallbacks": true},
  "messages": [{"role": "user", "content": "Hello"}]
}
```

## Cheapest provider for a model

```bash
curl https://openrouter.ai/api/v1/models/meta-llama/llama-3.3-70b-instruct/endpoints \
  -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

Inspect the `endpoints[].pricing` to pick the cheapest, then pin it:

```json
{ "provider": {"order": ["DeepInfra"], "allow_fallbacks": false} }
```

## Sort strategies

| `sort` | Optimizes for |
|--------|---------------|
| `price` | Lowest cost per token |
| `throughput` | Highest tokens/sec |
| `latency` | Lowest time-to-first-token |

## Routing flow

```mermaid
flowchart TD
    A[Request with provider prefs] --> B{order specified?}
    B -- yes --> C[Try providers in order]
    B -- no --> D[Sort by sort key]
    C --> E{success?}
    D --> E
    E -- yes --> F[Return response]
    E -- no, allow_fallbacks --> G[Next eligible provider]
    G --> E
    E -- no, allow_fallbacks=false --> H[Error: No endpoints found]
```

## Failure handling

If no eligible provider can serve the request, you may get **"No endpoints found for <model>"** (often as an error in a 200 body) or **"Provider returned error"**. Loosen constraints (`allow_fallbacks: true`, drop `only`) or add a `models` fallback. See `02-api-reference/08-errors-and-rate-limits.md`.

> Verification needed: confirm exact `provider` field names/values with <https://openrouter.ai/docs>.

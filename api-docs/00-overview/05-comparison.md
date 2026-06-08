# Comparison

## OpenRouter vs calling providers directly

| Dimension | OpenRouter | Direct (OpenAI / Anthropic / ...) |
|-----------|------------|-----------------------------------|
| API keys | One (`sk-or-v1-...`) | One per provider |
| Schema | Single OpenAI-compatible | Each provider's own |
| Add a new model | Change a string | New SDK + integration |
| Fallback | Built-in (`models`, `provider`) | Build it yourself |
| Billing | One credit balance | One bill per provider |
| Free models | `:free` variants | Provider-specific or none |
| Latency overhead | Small gateway hop | None |
| Provider-only features | May lag | Immediate |
| Data contracts | Through OpenRouter (or BYOK) | Direct with provider |

**Use OpenRouter** for breadth, resilience, and unified billing. **Go direct** when you need a bleeding-edge provider feature or a direct contractual/data relationship.

## OpenRouter vs other LLM gateways

Other gateways exist (self-hosted proxies, cloud-vendor model gardens, aggregation libraries). OpenRouter's differentiators:

| Feature | OpenRouter |
|---------|------------|
| Hosted, zero-ops | Yes — no proxy to run |
| Breadth | 300+ models across many providers |
| OpenAI drop-in | Yes |
| Built-in fallback/routing | Yes (`models`, `provider`) |
| Free tier models | Yes (`:free`) |
| Usage/credit API | `/key`, `/credits`, `/generation` |
| BYOK | Yes |

Self-hosted proxies (e.g. an OpenAI-compatible router you run yourself) give you full control and no third-party hop, but you operate and scale them and integrate each provider. Cloud model gardens are tied to one cloud and a narrower catalog.

## Cost note

Because OpenRouter exposes per-model pricing via `/models` and a credit balance via `/credits`, it is straightforward to build cost-aware routing (cheapest capable model first). This is harder when juggling several direct provider bills. See `06-recipes/02-cheapest-model-router.md`.

## Decision guide

```mermaid
flowchart TD
    A[Need multiple models?] -- no, single provider forever --> B[Go direct]
    A -- yes --> C[Need zero-ops hosted gateway?]
    C -- no, want full control --> D[Self-hosted proxy]
    C -- yes --> E[OpenRouter]
    E --> F[Use models/provider for fallback + /credits for cost]
```

> Verification needed: feature parity of competing gateways changes; confirm current capabilities with each vendor.

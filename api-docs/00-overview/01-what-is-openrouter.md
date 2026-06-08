# What is OpenRouter

OpenRouter is a **unified API gateway** that sits in front of 300+ large language models from dozens of providers. You send a request to one endpoint, name a model with a string id, and OpenRouter forwards the request to the right provider, normalizes the response into an OpenAI-compatible shape, and bills you from a single credit balance.

## The problem it solves

Without a gateway, integrating multiple model providers means:

- Multiple SDKs and HTTP schemas (OpenAI, Anthropic, Google, etc.).
- Multiple API keys, dashboards, and billing relationships.
- Per-provider quirks for streaming, tool calling, and errors.
- No single place to compare price/latency or fall back when one provider is down.

OpenRouter collapses all of that into **one key**, **one schema**, and **one bill**.

```mermaid
flowchart LR
    App[Your App / Agent] -->|one key, one schema| OR[OpenRouter Gateway]
    OR --> OpenAI[OpenAI]
    OR --> Anthropic[Anthropic]
    OR --> Google[Google]
    OR --> Meta[Meta / Llama]
    OR --> Mistral[Mistral]
    OR --> DeepSeek[DeepSeek]
    OR --> More[300+ models]
```

## What you get

| Capability | Description |
|------------|-------------|
| Unified schema | OpenAI-compatible `/chat/completions`, `/completions`, `/models`. |
| One key | A single `sk-or-v1-...` key for every model. |
| Routing & fallback | `models` fallback array + `provider` preferences route around failures. |
| Cost tracking | `/credits` and `/key` report usage and remaining balance. |
| Free models | `:free` variants for many models. |
| Drop-in SDK use | Point the OpenAI SDK at the OpenRouter base URL. |
| BYOK | Optionally bring your own provider keys. |
| Transforms | Built-in prompt transforms (e.g. middle-out compression). |

## How a request flows

1. You POST to `https://openrouter.ai/api/v1/chat/completions` with `Authorization: Bearer sk-or-v1-...`.
2. You specify `model` (e.g. `openai/gpt-4o-mini`) and optionally `models` (fallbacks) and `provider` (routing prefs).
3. OpenRouter picks an endpoint/provider, applies any transforms, and forwards the request.
4. The provider responds; OpenRouter normalizes it and meters the cost against your credits.
5. You receive an OpenAI-shaped response with `choices` and `usage`.

## When to use OpenRouter

- You want to **experiment across models** without rewriting integration code.
- You need **resilience** — automatic fallback when a provider errors.
- You want **one bill** and central usage tracking.
- You are building an **agent** that should pick the cheapest capable model per task.

## When you might not

- You need a provider-specific feature not yet surfaced through the gateway.
- You have a strict data-residency or contractual requirement to call a provider directly.
- You already have deep single-provider tooling and no need for breadth.

See `05-comparison.md` for a side-by-side with calling providers directly.

---

> Verification needed: confirm exact model count and feature set with <https://openrouter.ai/docs>.

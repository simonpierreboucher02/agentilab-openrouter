# Popular Models

Common model ids by provider. **Always confirm current ids and pricing with `GET /models`** — the catalog changes frequently.

## OpenAI

| Model id | Notes |
|----------|-------|
| `openai/gpt-4o-mini` | Cheap, fast default used throughout this doc |
| `openai/gpt-4o` | Stronger multimodal |

## Anthropic

| Model id | Notes |
|----------|-------|
| `anthropic/claude-sonnet-4-6` | Strong general model |
| `anthropic/claude-3.5-sonnet` | Widely used (verify exact id) |

## Google

| Model id | Notes |
|----------|-------|
| `google/gemini-2.0-flash-001` | Fast, low cost |
| `google/gemini-pro-1.5` | Large context (verify exact id) |

## Meta (Llama)

| Model id | Notes |
|----------|-------|
| `meta-llama/llama-3.3-70b-instruct` | Strong open model |
| `meta-llama/llama-3.3-70b-instruct:free` | Free variant |

## DeepSeek

| Model id | Notes |
|----------|-------|
| `deepseek/deepseek-chat` | Cost-effective general model |
| `deepseek/deepseek-chat:free` | Free variant (verify availability) |

## Mistral

| Model id | Notes |
|----------|-------|
| `mistralai/mistral-large` | Flagship Mistral |
| `mistralai/mistral-small` | Cheaper option |

## Free options

Append `:free` to many ids:

```
meta-llama/llama-3.3-70b-instruct:free
deepseek/deepseek-chat:free
```

Discover all free ids:

```bash
curl -s https://openrouter.ai/api/v1/models \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  | jq -r '.data[].id | select(endswith(":free"))'
```

## Choosing a model

| Goal | Suggestion |
|------|------------|
| Cheapest paid default | `openai/gpt-4o-mini` |
| Zero cost prototyping | a `:free` Llama/DeepSeek variant |
| Strong reasoning | `anthropic/claude-sonnet-4-6` |
| Fast + cheap multimodal | `google/gemini-2.0-flash-001` |
| Open-weight | `meta-llama/llama-3.3-70b-instruct` |

Use the cheapest-model router (`06-recipes/02-cheapest-model-router.md`) to pick automatically.

> Verification needed: exact ids and availability change. Confirm via `GET /models` and <https://openrouter.ai/models>.

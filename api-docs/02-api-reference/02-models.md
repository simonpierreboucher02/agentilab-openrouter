# Models

> **FEATURED**

## List all models — `GET /models`

Returns the full catalog (~345 models) with pricing, context length, and architecture.

```bash
curl https://openrouter.ai/api/v1/models \
  -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

### Response shape

```json
{
  "data": [
    {
      "id": "openai/gpt-4o-mini",
      "name": "OpenAI: GPT-4o-mini",
      "context_length": 128000,
      "pricing": {
        "prompt": "0.00000015",
        "completion": "0.0000006",
        "request": "0",
        "image": "0"
      },
      "architecture": {
        "modality": "text->text",
        "input_modalities": ["text", "image"],
        "tokenizer": "GPT"
      },
      "top_provider": {
        "context_length": 128000,
        "max_completion_tokens": 16384,
        "is_moderated": true
      }
    }
  ]
}
```

### Key fields

| Field | Meaning |
|-------|---------|
| `id` | Model id to pass as `model` |
| `name` | Human-readable name |
| `context_length` | Max context window (tokens) |
| `pricing.prompt` | Cost per input token (string) |
| `pricing.completion` | Cost per output token (string) |
| `pricing.request` | Per-request fee (often `0`) |
| `pricing.image` | Cost per image input |
| `architecture` | Modality, input modalities, tokenizer |
| `top_provider` | Default provider's limits |

Pricing values are strings — parse with `float()` / `parseFloat()`.

## Endpoints for a single model — `GET /models/{author}/{slug}/endpoints`

Lists every provider serving a model with per-provider pricing and limits.

```bash
curl https://openrouter.ai/api/v1/models/meta-llama/llama-3.3-70b-instruct/endpoints \
  -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

```json
{
  "data": {
    "id": "meta-llama/llama-3.3-70b-instruct",
    "name": "Meta: Llama 3.3 70B Instruct",
    "endpoints": [
      {
        "name": "Together",
        "context_length": 131072,
        "pricing": {"prompt": "0.00000088", "completion": "0.00000088"},
        "max_completion_tokens": 4096
      },
      {
        "name": "DeepInfra",
        "context_length": 131072,
        "pricing": {"prompt": "0.00000023", "completion": "0.0000004"}
      }
    ]
  }
}
```

Use this to choose the cheapest or fastest provider for a model, then pin it with `provider.order`.

## Find cheapest text models (Python)

```python
import os, requests

KEY = os.environ["OPENROUTER_API_KEY"]
data = requests.get("https://openrouter.ai/api/v1/models",
                    headers={"Authorization": f"Bearer {KEY}"}, timeout=60).json()["data"]

ranked = sorted(
    data,
    key=lambda m: float(m["pricing"]["prompt"]) + float(m["pricing"]["completion"]),
)
for m in ranked[:10]:
    print(m["id"], m["pricing"]["prompt"], m["pricing"]["completion"])
```

## Find free models

```python
free = [m["id"] for m in data if m["id"].endswith(":free")]
print(free)
```

> Verification needed: confirm exact field names and model count with <https://openrouter.ai/docs>.

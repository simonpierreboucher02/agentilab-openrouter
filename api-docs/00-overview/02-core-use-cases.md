# Core Use Cases

OpenRouter's single-gateway model unlocks several practical patterns.

## 1. Multi-model experimentation

Try the same prompt across providers by changing one string.

```python
import os
from openai import OpenAI

client = OpenAI(base_url="https://openrouter.ai/api/v1",
                api_key=os.environ["OPENROUTER_API_KEY"])

for model in ["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6", "google/gemini-2.0-flash-001"]:
    r = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": "Summarize quantum entanglement in one sentence."}],
        max_tokens=80,
    )
    print(model, "->", r.choices[0].message.content)
```

## 2. Cost optimization

Route cheap tasks to inexpensive or `:free` models and reserve premium models for hard tasks. Discover prices via `/models`, then pick (see `06-recipes/02-cheapest-model-router.md`).

## 3. Resilience via fallback

Provide a `models` array; if the first is unavailable, OpenRouter tries the next.

```bash
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openai/gpt-4o-mini",
    "models": ["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6", "meta-llama/llama-3.3-70b-instruct"],
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

## 4. Agents with tool calling

OpenRouter supports OpenAI-style `tools` / `tool_choice`, so agent frameworks work unchanged. See `04-agent-integrations/02-tool-calling.md`.

## 5. RAG synthesis

Use a vector store you already have; send retrieved chunks to any OpenRouter model for synthesis, then cite. See `04-agent-integrations/05-rag-with-openrouter.md`.

## 6. Backend LLM proxy

Hide your key behind a server that injects `Authorization`, `HTTP-Referer`, and `X-Title`, and streams responses to clients. See `03-code-examples/06-node-express-backend.md`.

## 7. Provider preference / BYOK

Use `provider` to pin order, allow/deny providers, or enforce data policies. Optionally bring your own provider keys. See `02-api-reference/06-provider-routing.md`.

## Use-case to feature map

| Use case | Key feature |
|----------|-------------|
| Try many models | One key + model string |
| Save money | `:free` variants, `/models` pricing, `max_tokens` |
| Stay up | `models` fallback, `provider` order |
| Build agents | `tools` / `tool_choice` |
| RAG | Any model for synthesis |
| Hide keys | Backend proxy + headers |

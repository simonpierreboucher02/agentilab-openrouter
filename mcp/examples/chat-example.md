# Example — Chat with Fallback

Calling `openrouter_chat` with the cheap default model `openai/gpt-4o-mini` and a `models` fallback list.

---

## Goal

Generate a short answer cheaply, with automatic recovery if the primary model is unavailable.

## Tool call

```json
{
  "name": "openrouter_chat",
  "arguments": {
    "model": "openai/gpt-4o-mini",
    "messages": [
      { "role": "system", "content": "You are a concise technical assistant." },
      { "role": "user", "content": "In two sentences, what is the Model Context Protocol?" }
    ],
    "max_tokens": 120,
    "temperature": 0.3,
    "models": ["anthropic/claude-3.5-haiku", "moonshotai/kimi-k2.6:free"]
  }
}
```

- `model` — the primary (cheap) model.
- `models` — fallback list tried in order if the primary fails or has no endpoint.
- `max_tokens` — caps output cost.

## Output

```json
{
  "id": "gen-9a2f",
  "model": "openai/gpt-4o-mini",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "The Model Context Protocol (MCP) is an open standard that lets AI applications connect to external tools and data through a uniform interface. It standardizes how models discover and call capabilities, replacing one-off integrations."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": { "prompt_tokens": 29, "completion_tokens": 44, "total_tokens": 73 }
}
```

> Note: `model` in the response tells you which model actually ran. Under fallback it may differ from the primary you requested.

## What if the primary fails?

If `openai/gpt-4o-mini` returned `No endpoints found` or `Provider returned error`, OpenRouter would automatically try `anthropic/claude-3.5-haiku`, then `moonshotai/kimi-k2.6:free`. The response `model` field reflects the one that succeeded.

## Free-only variant (zero cost)

```json
{
  "name": "openrouter_chat",
  "arguments": {
    "model": "moonshotai/kimi-k2.6:free",
    "messages": [ { "role": "user", "content": "Draft a tweet about MCP." } ],
    "max_tokens": 80
  }
}
```

Free models cost `$0` but may have stricter rate limits.

## Cite the result

After success, report: model id used (`openai/gpt-4o-mini`) and tokens (`73 total`).

See [Tools Reference](../docs/03-tools-reference.md) and [Agent Usage](../docs/06-agent-usage.md).

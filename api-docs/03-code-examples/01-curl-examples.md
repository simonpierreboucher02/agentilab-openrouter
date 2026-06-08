# curl Examples

All examples read the key from `$OPENROUTER_API_KEY`. Set it first:

```bash
export OPENROUTER_API_KEY="sk-or-v1-..."
```

## Basic chat

```bash
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -H "HTTP-Referer: https://agentilab.example" \
  -H "X-Title: AgentiLab" \
  -d '{
    "model": "openai/gpt-4o-mini",
    "messages": [{"role": "user", "content": "Hello!"}],
    "max_tokens": 64
  }'
```

## System + user messages

```bash
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openai/gpt-4o-mini",
    "messages": [
      {"role": "system", "content": "You answer in haiku."},
      {"role": "user", "content": "Describe the ocean."}
    ]
  }'
```

## Streaming (SSE)

```bash
curl -N https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"openai/gpt-4o-mini","stream":true,
       "messages":[{"role":"user","content":"Count to five."}]}'
```

## Fallback models + provider routing

```bash
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openai/gpt-4o-mini",
    "models": ["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6"],
    "provider": {"sort": "price", "allow_fallbacks": true},
    "messages": [{"role": "user", "content": "Hello"}]
  }'
```

## Free model

```bash
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"meta-llama/llama-3.3-70b-instruct:free",
       "messages":[{"role":"user","content":"Hi"}]}'
```

## JSON mode

```bash
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openai/gpt-4o-mini",
    "response_format": {"type": "json_object"},
    "messages": [{"role": "user", "content": "Return {\"status\":\"ok\"} as JSON."}]
  }'
```

## List models (and filter with jq)

```bash
curl -s https://openrouter.ai/api/v1/models \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  | jq '.data[] | select(.id | endswith(":free")) | .id'
```

## Cheapest 10 models (jq)

```bash
curl -s https://openrouter.ai/api/v1/models \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  | jq -r '.data | sort_by((.pricing.prompt|tonumber)+(.pricing.completion|tonumber))
           | .[:10][] | "\(.id)\t\(.pricing.prompt)\t\(.pricing.completion)"'
```

## Model endpoints

```bash
curl -s https://openrouter.ai/api/v1/models/meta-llama/llama-3.3-70b-instruct/endpoints \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" | jq '.data.endpoints'
```

## Key, credits, generation

```bash
curl -s https://openrouter.ai/api/v1/key      -H "Authorization: Bearer $OPENROUTER_API_KEY" | jq
curl -s https://openrouter.ai/api/v1/credits  -H "Authorization: Bearer $OPENROUTER_API_KEY" | jq
curl -s "https://openrouter.ai/api/v1/generation?id=gen-abc123" \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" | jq
```

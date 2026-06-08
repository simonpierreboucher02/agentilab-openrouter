# All Endpoints

Complete catalog of OpenRouter REST endpoints. Base URL: `https://openrouter.ai/api/v1`. All require `Authorization: Bearer sk-or-v1-...`.

| Method | Path | Purpose | Doc |
|--------|------|---------|-----|
| POST | `/chat/completions` | Chat completion (OpenAI-compatible). Primary endpoint. Supports streaming, tools, `models`, `provider`, `transforms`, `route`. | `01-chat-completions.md` |
| POST | `/completions` | Legacy text completion (single `prompt`). | `03-completions.md` |
| GET | `/models` | List all models with pricing, context length, architecture (~345 models). | `02-models.md` |
| GET | `/models/{author}/{slug}/endpoints` | Provider list + per-provider pricing/limits for one model. | `02-models.md` |
| GET | `/key` | Metadata for the current API key (label, usage, limit, remaining, free-tier). | `04-key-and-credits.md` |
| GET | `/credits` | Account credit totals (`total_credits`, `total_usage`). | `04-key-and-credits.md` |
| GET | `/generation?id={genId}` | Cost/stats for a past generation (native token counts, total cost, latency). | `05-generation-stats.md` |

## Quick reference calls

```bash
# Chat
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" -H "Content-Type: application/json" \
  -d '{"model":"openai/gpt-4o-mini","messages":[{"role":"user","content":"Hi"}]}'

# Legacy completion
curl https://openrouter.ai/api/v1/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" -H "Content-Type: application/json" \
  -d '{"model":"openai/gpt-4o-mini","prompt":"Hello"}'

# Models
curl https://openrouter.ai/api/v1/models -H "Authorization: Bearer $OPENROUTER_API_KEY"

# Model endpoints
curl https://openrouter.ai/api/v1/models/openai/gpt-4o-mini/endpoints \
  -H "Authorization: Bearer $OPENROUTER_API_KEY"

# Key info
curl https://openrouter.ai/api/v1/key -H "Authorization: Bearer $OPENROUTER_API_KEY"

# Credits
curl https://openrouter.ai/api/v1/credits -H "Authorization: Bearer $OPENROUTER_API_KEY"

# Generation stats
curl "https://openrouter.ai/api/v1/generation?id=gen-abc123" \
  -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

> Verification needed: OpenRouter may offer additional endpoints (e.g. auth/coinbase, providers list). Confirm the complete surface at <https://openrouter.ai/docs>.

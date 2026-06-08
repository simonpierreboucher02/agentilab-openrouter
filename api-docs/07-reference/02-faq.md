# FAQ

**1. Can one key really reach many models?**
Yes. A single `sk-or-v1-...` key reaches 300+ models across providers. Change the `model` string to switch.

**2. Is OpenRouter OpenAI-compatible?**
Yes. It mirrors the OpenAI REST schema. Use the OpenAI SDK by setting `base_url=https://openrouter.ai/api/v1` and `api_key` to your OpenRouter key.

**3. What is the base URL?**
`https://openrouter.ai/api/v1`.

**4. How are models named?**
`author/model`, e.g. `openai/gpt-4o-mini`, `anthropic/claude-sonnet-4-6`, `google/gemini-2.0-flash-001`. Add a suffix like `:free` for variants.

**5. Are there free models?**
Yes — many models have a `:free` variant (e.g. `meta-llama/llama-3.3-70b-instruct:free`). They have tighter rate limits.

**6. How do I list all models and prices?**
`GET /models` returns ids, `context_length`, and `pricing` (per-token strings). See `02-api-reference/02-models.md`.

**7. How does fallback work?**
Pass a `models` array; OpenRouter tries each in order. `resp.model` shows which answered. See `04-agent-integrations/03-fallback-and-routing.md`.

**8. How do I control which provider serves a model?**
Use the `provider` object (`order`, `sort`, `only`, `ignore`, `allow_fallbacks`). See `02-api-reference/06-provider-routing.md`.

**9. How do I check my balance?**
`GET /credits` (account totals) and `GET /key` (per-key usage/limit).

**10. How do I see the exact cost of a call?**
`GET /generation?id={resp.id}` returns `total_cost` and native token counts.

**11. What is BYOK?**
Bring Your Own Key — supply your own provider keys so requests route through your direct provider account.

**12. What are transforms?**
Prompt processing such as `middle-out` to fit long prompts into a model's context window: `"transforms": ["middle-out"]`.

**13. Why did I get an error with HTTP 200?**
OpenRouter can return a 200 whose body contains `{"error": ...}` for routing problems (`No endpoints found`, `Provider returned error`). Always check the body. See `02-api-reference/08-errors-and-rate-limits.md`.

**14. What do `HTTP-Referer` and `X-Title` do?**
They identify your app for openrouter.ai analytics/leaderboards. Optional but recommended.

**15. Does streaming work?**
Yes — set `stream: true`; output arrives as SSE `data:` lines ending with `[DONE]`.

**16. Does tool/function calling work?**
Yes, OpenAI-style `tools` / `tool_choice`. Support varies by model; use a tool-capable model. See `04-agent-integrations/02-tool-calling.md`.

**17. How do I keep my key safe?**
Never put it in frontend code. Use a backend proxy and a secrets manager. Set per-key limits and rotate. See `05-production-patterns/04-security-and-keys.md`.

**18. What happens at 402?**
Insufficient credits. Add credits or switch to a `:free` model.

**19. What happens at 429?**
Rate limited. Back off (respect `Retry-After`), retry, and consider spreading load via the `models` array.

**20. Can I use it with LangChain / LlamaIndex / Vercel AI SDK?**
Yes. Point their OpenAI-compatible client at the OpenRouter base URL, or use `@openrouter/ai-sdk-provider` for the Vercel AI SDK.

> Verification needed: confirm specifics with <https://openrouter.ai/docs>.

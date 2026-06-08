# Glossary

**Gateway** — A single API endpoint that fronts many model providers. OpenRouter is an LLM gateway: one key and one schema reach 300+ models.

**Routing** — Choosing which model and/or provider serves a request. Controlled with `model`, `models`, and `provider`.

**Fallback** — Automatically trying the next option when one fails. The `models` array (across models) and `provider.allow_fallbacks` (across providers for one model) provide it.

**Provider** — The upstream company/host actually running a model (e.g. OpenAI, Together, DeepInfra). One model id may be served by several providers.

**BYOK (Bring Your Own Key)** — Supplying your own provider API keys so OpenRouter routes through your direct provider account.

**Transforms** — Prompt-level processing applied before sending to the model. Best known: `middle-out`, which compresses the middle of an over-long prompt to fit the context window.

**Credits** — Prepaid balance OpenRouter bills paid usage against. Check via `/credits` and `/key`.

**Context length** — Maximum number of tokens (input + sometimes output) a model can handle in one request. Reported per model by `/models` (`context_length`).

**`:free` variant** — A zero-cost version of a model (e.g. `meta-llama/llama-3.3-70b-instruct:free`). Lower rate limits; great for testing.

**Model id** — The string identifying a model: `author/model[:variant]`, e.g. `openai/gpt-4o-mini`, `anthropic/claude-sonnet-4-6`.

**Token** — The unit models read/write text in. Pricing is per token (`pricing.prompt` for input, `pricing.completion` for output).

**Usage** — Token counts returned in a response (`prompt_tokens`, `completion_tokens`, `total_tokens`).

**Generation** — A single model call. Identified by the response `id` (e.g. `gen-...`); query cost/stats via `/generation?id=`.

**Error-in-200** — An OpenRouter response with HTTP status 200 that nonetheless contains an `error` field (e.g. `No endpoints found`, `Provider returned error`). Always check the body.

**Streaming (SSE)** — Server-Sent Events delivering output token-by-token (`stream: true`). Ends with `data: [DONE]`.

**Tool calling / function calling** — The model requesting that your code run a named function with arguments, via `tools` and `tool_choice`.

**`HTTP-Referer` / `X-Title`** — Optional headers identifying your app for openrouter.ai ranking/analytics.

**OpenAI-compatible** — OpenRouter mirrors the OpenAI REST schema, so OpenAI SDKs work by changing `base_url` and `api_key`.

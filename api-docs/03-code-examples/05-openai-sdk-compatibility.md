# OpenAI SDK Compatibility (Drop-in)

OpenRouter implements the OpenAI REST schema, so existing OpenAI SDK code works by changing **two settings**: the base URL and the API key. Model ids become `author/model`.

## The two changes

| Setting | OpenAI direct | OpenRouter |
|---------|---------------|------------|
| Base URL | `https://api.openai.com/v1` | `https://openrouter.ai/api/v1` |
| API key | `OPENAI_API_KEY` (`sk-...`) | `OPENROUTER_API_KEY` (`sk-or-v1-...`) |
| Model id | `gpt-4o-mini` | `openai/gpt-4o-mini` |

## Python: before / after

Before (OpenAI direct):

```python
from openai import OpenAI
client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])
resp = client.chat.completions.create(model="gpt-4o-mini", messages=msgs)
```

After (OpenRouter):

```python
import os
from openai import OpenAI

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.environ["OPENROUTER_API_KEY"],
)
resp = client.chat.completions.create(model="openai/gpt-4o-mini", messages=msgs)
```

## JavaScript: before / after

Before:

```javascript
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
await client.chat.completions.create({ model: "gpt-4o-mini", messages });
```

After:

```javascript
const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: { "HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab" },
});
await client.chat.completions.create({ model: "openai/gpt-4o-mini", messages });
```

## Environment-toggle pattern

Switch providers without code changes:

```python
import os
from openai import OpenAI

USE_OPENROUTER = os.environ.get("USE_OPENROUTER") == "1"

client = OpenAI(
    base_url="https://openrouter.ai/api/v1" if USE_OPENROUTER else "https://api.openai.com/v1",
    api_key=os.environ["OPENROUTER_API_KEY" if USE_OPENROUTER else "OPENAI_API_KEY"],
)
model = "openai/gpt-4o-mini" if USE_OPENROUTER else "gpt-4o-mini"
```

## What carries over

- `chat.completions.create` (incl. streaming, `tools`, `tool_choice`, `response_format`).
- `completions.create` (legacy).
- `models.list`.
- `usage` accounting in responses.

## OpenRouter extras

Pass extra fields via `extra_body` (Python) or as top-level keys (JS): `models`, `provider`, `transforms`, `route`. These are ignored by OpenAI's server, keeping code portable.

```python
client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=msgs,
    extra_body={"models": ["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6"]},
)
```

## Other frameworks

- **LangChain** — use `ChatOpenAI` with `base_url`/`openai_api_base` set to the OpenRouter URL.
- **LlamaIndex** — use the OpenAI-compatible LLM with `api_base` set.
- **Vercel AI SDK** — use `@openrouter/ai-sdk-provider` (see `07-reference/05-links-and-resources.md`).

> Verification needed: confirm any framework-specific config against its docs and <https://openrouter.ai/docs>.

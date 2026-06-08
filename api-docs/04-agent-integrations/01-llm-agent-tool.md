# OpenRouter as an LLM Agent Tool

OpenRouter is an excellent "brain" for agents: one key reaches 300+ models, so an agent can pick the cheapest capable model per step and fall back automatically.

## Minimal agent loop (Python)

```python
import os, json
from openai import OpenAI

client = OpenAI(base_url="https://openrouter.ai/api/v1",
                api_key=os.environ["OPENROUTER_API_KEY"])
HEADERS = {"HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"}

def call_model(messages, model="openai/gpt-4o-mini", **kw):
    resp = client.chat.completions.create(
        model=model, messages=messages, extra_headers=HEADERS, **kw)
    return resp

def agent(task: str) -> str:
    messages = [
        {"role": "system", "content": "You are a helpful agent. Be concise."},
        {"role": "user", "content": task},
    ]
    resp = call_model(messages, max_tokens=400)
    return resp.choices[0].message.content

print(agent("Draft a 2-line product tagline for a router."))
```

## Cost-tiered model selection

Use a cheap model first; escalate only when the task is hard.

```python
TIERS = {
    "cheap":   "openai/gpt-4o-mini",
    "strong":  "anthropic/claude-sonnet-4-6",
    "free":    "meta-llama/llama-3.3-70b-instruct:free",
}

def smart_call(messages, hard=False):
    model = TIERS["strong"] if hard else TIERS["cheap"]
    return call_model(messages, model=model, max_tokens=400)
```

## Built-in resilience

Give the agent a fallback chain so a single provider outage does not stop it:

```python
resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "Plan a 3-step task."}],
    extra_body={"models": [
        "openai/gpt-4o-mini",
        "anthropic/claude-sonnet-4-6",
        "meta-llama/llama-3.3-70b-instruct",
    ]},
    extra_headers=HEADERS,
)
```

## Tool-using agent

For agents that call functions/tools, see `02-tool-calling.md`. The schema is OpenAI-compatible, so existing agent frameworks work unchanged once pointed at the OpenRouter base URL.

## Architecture

```mermaid
flowchart LR
    A[Agent loop] -->|select model by tier| B[OpenRouter]
    A -->|tools/tool_choice| B
    B --> C[Best/cheapest provider]
    A -->|on failure| D[Fallback model in models array]
    D --> B
    A -->|after step| E[/generation?id for cost/]
```

## Best practices for agents

- Cap `max_tokens` per step.
- Use `:free` models for low-stakes scratch work.
- Always supply a `models` fallback array.
- Track spend per task via `/generation?id=` and stop at a budget.
- Handle error-in-200 (`No endpoints found`, `Provider returned error`).

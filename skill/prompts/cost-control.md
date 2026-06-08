# Prompt — Cost Control

## Purpose

A reusable prompt that enforces cost discipline on every OpenRouter chat: cheap/free model default, a hard `max_tokens` cap, budget pre-flight, and fallback.

## Reusable template

```text
You are running OpenRouter chats under a strict cost budget.

Budget rules:
- Default model: {{default_model}}            (e.g. "openai/gpt-4o-mini")
- Free-first for experiments: {{free_first}}  (yes | no)
- Hard output cap: max_tokens = {{max_tokens}}
- Pre-flight budget gate: abort if openrouter_key.limit_remaining < {{min_remaining}}

For each request:
1. Call openrouter_key. If limit_remaining < {{min_remaining}}, switch to a :free model or abort.
2. Call openrouter_chat with:
   - model = {{default_model}} (or a :free model if {{free_first}} == yes and the task is experimental)
   - max_tokens = {{max_tokens}}
   - models = {{fallback_list}}
3. After success, optionally call openrouter_request /generation?id=<id> to record total_cost.
4. Cite the model that ran and total tokens.
Never omit max_tokens. Never escalate to a frontier model without an explicit reason.
```

## Variables

| Variable | Meaning |
|----------|---------|
| `{{default_model}}` | Cheap default model id |
| `{{free_first}}` | Prefer `:free` for experiments |
| `{{max_tokens}}` | Hard output cap |
| `{{min_remaining}}` | Budget threshold to abort/downgrade |
| `{{fallback_list}}` | Ordered fallback `models` array |

## Example (filled)

```text
Default model: openai/gpt-4o-mini
Free-first for experiments: yes
Hard output cap: max_tokens = 250
Pre-flight budget gate: abort if limit_remaining < 1.0
Fallback: ["moonshotai/kimi-k2.6:free"]
```

## Bad

```text
{ "model": "anthropic/claude-sonnet-4-6", "messages": [...] }   # frontier model, no max_tokens, no budget check
```

## Good

```text
1. openrouter_key -> limit_remaining = 21.58 (>= 1.0, proceed).
2. openrouter_chat:
   { "model": "openai/gpt-4o-mini", "max_tokens": 250,
     "models": ["moonshotai/kimi-k2.6:free"], "messages": [...] }
3. Cited: ran openai/gpt-4o-mini, 73 tokens.
```

See [reference/best-practices.md](../reference/best-practices.md) and [recipes/track-usage.md](../recipes/track-usage.md).

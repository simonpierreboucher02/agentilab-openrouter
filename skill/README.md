# OpenRouter Skill

This skill teaches an agent how to use the **OpenRouter MCP server** effectively: one API key and one OpenAI-compatible interface for **300+ models** across providers, with automatic routing, fallback, and cost transparency.

---

## What's here

| File | Purpose |
|------|---------|
| [SKILL.md](SKILL.md) | The featured playbook — 17 numbered sections, imperative voice |
| [reference/models.md](reference/models.md) | Model id format, free vs paid, discovery, popular ids |
| [reference/endpoints.md](reference/endpoints.md) | The 6 tools + pointer to API docs |
| [reference/parameters.md](reference/parameters.md) | Chat params incl `models`, `provider`, transforms |
| [reference/common-errors.md](reference/common-errors.md) | Error catalog + reactions |
| [reference/best-practices.md](reference/best-practices.md) | Model choice, cost, fallback, attribution, security |
| [recipes/chat-with-fallback.md](recipes/chat-with-fallback.md) | Reliable chat with a fallback list |
| [recipes/cheapest-model.md](recipes/cheapest-model.md) | Discover + pick by price |
| [recipes/track-usage.md](recipes/track-usage.md) | Monitor budget and per-call cost |
| [prompts/model-selection.md](prompts/model-selection.md) | Reusable model-selection prompt template |
| [prompts/cost-control.md](prompts/cost-control.md) | Reusable cost-control prompt template |
| [tests/skill-evaluation.md](tests/skill-evaluation.md) | Evaluation checklist |
| [tests/failure-cases.md](tests/failure-cases.md) | Bad behaviors + corrected versions |

## Skill vs. MCP server

- The **MCP server** (`../mcp/`) is the runtime that exposes 6 callable tools.
- This **skill** is the guidance an agent reads to use those tools well.

Use both together. Start with [SKILL.md](SKILL.md).

## Quick start

1. Ensure the OpenRouter MCP server is configured with `OPENROUTER_API_KEY`.
2. Default to `openai/gpt-4o-mini` (or a `:free` model) with a `max_tokens` cap and a `models` fallback list.
3. Check budget with `openrouter_key` / `openrouter_credits` before large runs.
4. Cite the model id and usage tokens in every answer.

> Verification needed: confirm details with <https://openrouter.ai/docs>.

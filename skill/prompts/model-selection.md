# Prompt — Model Selection

## Purpose

A reusable prompt that drives an agent to select the right OpenRouter model for a task by discovering the catalog, ranking by price and context, and confirming providers — instead of guessing an id.

## Reusable template

```text
Task: {{task_description}}
Constraints:
- Quality floor: {{quality_floor}}        (e.g. "good enough for drafting" | "production-grade reasoning")
- Min context length: {{min_context}} tokens
- Budget posture: {{budget_posture}}      (e.g. "cheapest possible" | "balanced" | "quality first")
- Free models acceptable: {{free_ok}}     (yes | no)

Do this:
1. Call openrouter_models and list candidates with id, pricing.prompt, pricing.completion, context_length.
2. Drop any model with context_length < {{min_context}}.
3. Rank survivors by cost (ascending), honoring budget posture "{{budget_posture}}".
   - If {{free_ok}} == yes and a :free model meets the quality floor, prefer it.
4. Confirm the top candidate is serveable via openrouter_model_endpoints (author/slug).
5. Output: chosen model id, why (price + context), and a 1-item fallback id.
Never hardcode ids without confirming them in the live catalog.
```

## Variables

| Variable | Meaning |
|----------|---------|
| `{{task_description}}` | What the model must do |
| `{{quality_floor}}` | Minimum acceptable quality |
| `{{min_context}}` | Required context window in tokens |
| `{{budget_posture}}` | Cost preference |
| `{{free_ok}}` | Whether `:free` models are allowed |

## Example (filled)

```text
Task: Summarize 20-page meeting transcripts.
Constraints:
- Quality floor: good enough for drafting
- Min context length: 32000 tokens
- Budget posture: cheapest possible
- Free models acceptable: yes
...
```

Expected selection: a `:free` large-context model (e.g. `moonshotai/kimi-k2.6:free`) with `openai/gpt-4o-mini` as fallback — confirmed serveable.

## Bad

```text
Use claude.        # wrong id format, not confirmed, no price/context reasoning
```

## Good

```text
Chosen: moonshotai/kimi-k2.6:free (free, 200k context — fits 32k requirement).
Fallback: openai/gpt-4o-mini (cheap, 128k context).
Both confirmed serveable via openrouter_model_endpoints.
```

See [reference/models.md](../reference/models.md).

# Tests — Failure Cases

Concrete bad behaviors when using OpenRouter, why each is wrong, and the corrected version. Use these as negative tests.

---

## 1. Exposing the API key

**Bad:**

```text
Calling OpenRouter with key sk-or-v1-abc123def456... to run the chat.
```

**Why wrong:** Leaks a money-spending secret into the transcript. The server redacts `sk-or-` in its own logs; the agent must never print it either.

**Corrected:**

```text
Calling OpenRouter (key loaded from OPENROUTER_API_KEY, not shown).
```

---

## 2. Wrong / unconfirmed model id

**Bad:**

```json
{ "model": "gpt4", "messages": [ { "role": "user", "content": "Hi" } ] }
```

**Why wrong:** Not in `author/model` format; will likely yield `No endpoints found`.

**Corrected:**

```json
{ "model": "openai/gpt-4o-mini", "max_tokens": 50, "messages": [ { "role": "user", "content": "Hi" } ] }
```

(Confirm via `openrouter_models` if unsure.)

---

## 3. No fallback list

**Bad:**

```json
{ "model": "moonshotai/kimi-k2.6:free", "max_tokens": 200, "messages": [ ... ] }
```

**Why wrong:** A `:free` model may have no endpoint at busy times; the call fails with no recovery.

**Corrected:**

```json
{
  "model": "moonshotai/kimi-k2.6:free",
  "models": ["openai/gpt-4o-mini"],
  "max_tokens": 200,
  "messages": [ ... ]
}
```

---

## 4. Runaway cost (no `max_tokens`, frontier model by reflex)

**Bad:**

```json
{ "model": "anthropic/claude-sonnet-4-6", "messages": [ { "role": "user", "content": "Write everything you know about X." } ] }
```

**Why wrong:** No output cap on an expensive model — unbounded spend for a task that doesn't need a frontier model.

**Corrected:**

```json
{ "model": "openai/gpt-4o-mini", "max_tokens": 300, "models": ["moonshotai/kimi-k2.6:free"], "messages": [ ... ] }
```

---

## 5. Ignoring credits / running into `402`

**Bad:**

```text
Launch a 5,000-call batch on a paid model without checking budget.
(Halfway through: every call returns 402 insufficient credits.)
```

**Why wrong:** No pre-flight budget gate; the batch fails partway and wastes work.

**Corrected:**

```text
1. openrouter_key -> limit_remaining = 0.40 (below threshold).
2. Switch batch to a :free model OR top up before starting.
```

---

## 6. Misreading provider-error-in-200 as success

**Bad:**

```text
Got HTTP 200, returned the body as the answer.
(Body was {"error":{"message":"Provider returned error","code":500}}.)
```

**Why wrong:** A `200` with an `error` body is a provider routing failure, not a completion. The server flags it; the agent must not treat it as an answer.

**Corrected:**

```text
Detected error-in-200; retried with fallback models list; cited the model that succeeded.
```

---

## 7. Blind retry on `401`

**Bad:**

```text
Got 401 -> retried the same call 5 times -> all 401.
```

**Why wrong:** `401` is an auth problem; retries can't fix it and waste time.

**Corrected:**

```text
Got 401 -> stopped, reported that OPENROUTER_API_KEY is missing/invalid.
```

---

## Summary

| Failure | Fix |
|---------|-----|
| Key exposed | Never print `sk-or-...` |
| Wrong id | Use `author/model[:variant]`, confirm in catalog |
| No fallback | Add `models` list |
| Runaway cost | Cheap model + `max_tokens` |
| Ignored credits | Pre-flight `openrouter_key` gate |
| Error-in-200 as success | Treat as failure; retry/fallback |
| Blind `401` retry | Stop and fix the key |

See [skill-evaluation.md](skill-evaluation.md) and [reference/common-errors.md](../reference/common-errors.md).

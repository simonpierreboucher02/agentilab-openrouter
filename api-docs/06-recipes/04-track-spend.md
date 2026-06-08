# Recipe: Track Spend

Combine `/credits`, response `usage`, and `/generation?id=` to measure and enforce spending.

## 1. Snapshot balance

```python
import os, requests

KEY = os.environ["OPENROUTER_API_KEY"]
H = {"Authorization": f"Bearer {KEY}"}

def remaining():
    d = requests.get("https://openrouter.ai/api/v1/credits", headers=H, timeout=30).json()["data"]
    return d["total_credits"] - d["total_usage"]

print(f"Remaining: ${remaining():.4f}")
```

## 2. Exact cost of one call via /generation

```python
from openai import OpenAI

client = OpenAI(base_url="https://openrouter.ai/api/v1", api_key=KEY)

resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "Hello"}],
    max_tokens=32,
    extra_headers={"HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"},
)

stats = requests.get("https://openrouter.ai/api/v1/generation",
                     headers=H, params={"id": resp.id}, timeout=30).json()["data"]
print("model:", stats["model"])
print("tokens:", stats.get("tokens_prompt"), "+", stats.get("tokens_completion"))
print("cost: $", stats.get("total_cost"))
```

## 3. Estimate cost before calling (from /models pricing)

```python
models = requests.get("https://openrouter.ai/api/v1/models", headers=H, timeout=60).json()["data"]
price = {m["id"]: m["pricing"] for m in models}

def estimate(model, prompt_tokens, completion_tokens):
    p = price[model]
    return prompt_tokens * float(p["prompt"]) + completion_tokens * float(p["completion"])

print("est $", estimate("openai/gpt-4o-mini", 1000, 500))
```

## 4. Per-task budget enforcer

```python
class Budget:
    def __init__(self, limit_usd):
        self.limit = limit_usd
        self.spent = 0.0

    def charge(self, gen_id):
        s = requests.get("https://openrouter.ai/api/v1/generation",
                         headers=H, params={"id": gen_id}, timeout=30).json()["data"]
        self.spent += float(s.get("total_cost") or 0.0)
        if self.spent > self.limit:
            raise RuntimeError(f"Budget exceeded: ${self.spent:.4f} > ${self.limit:.4f}")
        return self.spent

budget = Budget(0.05)
r = client.chat.completions.create(model="openai/gpt-4o-mini",
                                   messages=[{"role": "user", "content": "Hi"}], max_tokens=20)
print("spent so far: $", budget.charge(r.id))
```

## 5. Quick balance check (curl)

```bash
curl -s https://openrouter.ai/api/v1/credits -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  | jq '.data | {remaining: (.total_credits - .total_usage)}'
```

## Notes

- `usage` in the chat response gives token counts immediately; `/generation` gives exact dollar cost (may need a short delay).
- Poll `/credits` periodically rather than on every call to avoid extra requests.
- Set a per-key dashboard limit as a hard backstop.

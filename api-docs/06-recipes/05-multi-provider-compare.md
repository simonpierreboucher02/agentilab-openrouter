# Recipe: Multi-Provider Compare

Send the same prompt to several models/providers and compare answers, latency, and cost. Useful for evaluation and model selection.

## Python (sequential)

```python
import os, time, requests
from openai import OpenAI

KEY = os.environ["OPENROUTER_API_KEY"]
H = {"Authorization": f"Bearer {KEY}"}
client = OpenAI(base_url="https://openrouter.ai/api/v1", api_key=KEY)
HEADERS = {"HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"}

MODELS = [
    "openai/gpt-4o-mini",
    "anthropic/claude-sonnet-4-6",
    "google/gemini-2.0-flash-001",
    "meta-llama/llama-3.3-70b-instruct",
    "deepseek/deepseek-chat",
]

PROMPT = "In one sentence, what makes a good API gateway?"

def gen_cost(gen_id):
    try:
        s = requests.get("https://openrouter.ai/api/v1/generation",
                         headers=H, params={"id": gen_id}, timeout=30).json()["data"]
        return s.get("total_cost")
    except Exception:
        return None

def compare():
    rows = []
    for model in MODELS:
        t0 = time.time()
        try:
            r = client.chat.completions.create(
                model=model,
                messages=[{"role": "user", "content": PROMPT}],
                max_tokens=120,
                extra_headers=HEADERS,
            )
            dt = time.time() - t0
            if getattr(r, "error", None):
                rows.append((model, "ERROR", dt, None, r.error))
                continue
            text = r.choices[0].message.content
            time.sleep(0.5)  # let stats settle
            rows.append((model, text, dt, gen_cost(r.id), None))
        except Exception as e:
            rows.append((model, "ERROR", time.time() - t0, None, str(e)))
    return rows

for model, text, dt, cost, err in compare():
    print("=" * 70)
    print(f"{model}  ({dt:.2f}s, cost={cost})")
    print(err or text)
```

## Python (parallel with threads)

```python
import concurrent.futures as cf

def one(model):
    t0 = time.time()
    r = client.chat.completions.create(
        model=model, messages=[{"role": "user", "content": PROMPT}],
        max_tokens=120, extra_headers=HEADERS)
    return model, r.choices[0].message.content, time.time() - t0

with cf.ThreadPoolExecutor(max_workers=5) as ex:
    for model, text, dt in ex.map(one, MODELS):
        print(f"\n## {model} ({dt:.2f}s)\n{text}")
```

## JavaScript (parallel)

```javascript
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: { "HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab" },
});

const MODELS = [
  "openai/gpt-4o-mini",
  "anthropic/claude-sonnet-4-6",
  "google/gemini-2.0-flash-001",
];
const PROMPT = "In one sentence, what makes a good API gateway?";

const results = await Promise.all(
  MODELS.map(async (model) => {
    const t0 = Date.now();
    const r = await client.chat.completions.create({
      model, messages: [{ role: "user", content: PROMPT }], max_tokens: 120,
    });
    return { model, ms: Date.now() - t0, text: r.choices[0].message.content };
  })
);
results.forEach((r) => console.log(`\n## ${r.model} (${r.ms}ms)\n${r.text}`));
```

## What to compare

| Dimension | Source |
|-----------|--------|
| Answer quality | Manual/automatic eval |
| Latency | Wall-clock around the call |
| Cost | `/generation?id=` `total_cost` |
| Token usage | response `usage` |
| Provider used | `/generation?id=` `provider_name` |

Use the results to pick defaults and to seed your cheapest-model router (`02-cheapest-model-router.md`).

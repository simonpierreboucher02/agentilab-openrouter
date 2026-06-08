# RAG with OpenRouter

Retrieval-Augmented Generation (RAG) retrieves relevant context from your knowledge base and asks a model to synthesize an answer with citations. OpenRouter is ideal for the **synthesis** step: use any model, fall back automatically, and control cost.

```mermaid
flowchart LR
    Q[User question] --> R[Retriever / vector store]
    R --> C[Top-k chunks]
    C --> P[Build prompt with context]
    P --> OR[OpenRouter chat completion]
    OR --> A[Answer + citations]
```

> OpenRouter focuses on generation. Use your own vector store / embeddings pipeline (or an embeddings provider) for retrieval. This example assumes you already have retrieved chunks.

## Synthesis with citations (Python)

```python
import os
from openai import OpenAI

client = OpenAI(base_url="https://openrouter.ai/api/v1",
                api_key=os.environ["OPENROUTER_API_KEY"])
HEADERS = {"HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"}

# Pretend these came from your retriever
chunks = [
    {"id": "doc1", "text": "OpenRouter is a unified gateway to 300+ LLMs."},
    {"id": "doc2", "text": "Model ids look like author/model, e.g. openai/gpt-4o-mini."},
    {"id": "doc3", "text": "Add :free to a model id to use a zero-cost variant."},
]

def build_context(chunks):
    return "\n\n".join(f"[{c['id']}] {c['text']}" for c in chunks)

question = "How are models named, and how do I use a free model?"

messages = [
    {"role": "system", "content":
     "Answer ONLY from the provided context. Cite sources inline using their [id]. "
     "If the answer is not in the context, say you don't know."},
    {"role": "user", "content": f"Context:\n{build_context(chunks)}\n\nQuestion: {question}"},
]

resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=messages,
    max_tokens=300,
    temperature=0.1,
    extra_body={"models": ["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6"]},
    extra_headers=HEADERS,
)
print(resp.choices[0].message.content)
```

Expected style of answer:

```
Models are named author/model, e.g. openai/gpt-4o-mini [doc2]. To use a free
variant, append :free to the id [doc3].
```

## Why OpenRouter for RAG synthesis

| Benefit | How |
|---------|-----|
| Pick best/cheapest model | Swap `model` string; rank with `/models` pricing |
| Resilience | `models` fallback array |
| Cost control | Low `temperature`, capped `max_tokens`, `:free` for drafts |
| Provider choice | `provider` prefs for latency/price |

## Tips

- Keep `temperature` low (0–0.2) for faithful, grounded answers.
- Instruct the model to cite chunk ids and to refuse when context is insufficient.
- Cap `max_tokens` to bound cost per query.
- Use a `:free` model for development; escalate to a stronger model for production answers.
- Log `usage` / fetch `/generation?id=` to track per-query cost.

For provider routing details see `02-api-reference/06-provider-routing.md`; for cost control see `05-production-patterns/01-cost-control.md`.

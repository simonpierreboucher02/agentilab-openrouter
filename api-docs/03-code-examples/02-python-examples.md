# Python Examples

Two approaches: the **OpenAI SDK** pointed at OpenRouter (recommended) and **raw `requests`**.

Install:

```bash
pip install openai requests
export OPENROUTER_API_KEY="sk-or-v1-..."
```

## A. OpenAI SDK against OpenRouter

```python
import os
from openai import OpenAI

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.environ["OPENROUTER_API_KEY"],
)

HEADERS = {"HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"}

resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "Explain RAG in one sentence."}],
    max_tokens=80,
    temperature=0.2,
    extra_headers=HEADERS,
)
print(resp.choices[0].message.content)
print("usage:", resp.usage)
```

### Streaming

```python
stream = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "Stream a short poem."}],
    stream=True,
    extra_headers=HEADERS,
)
for chunk in stream:
    piece = chunk.choices[0].delta.content
    if piece:
        print(piece, end="", flush=True)
print()
```

### Multi-turn conversation

```python
messages = [{"role": "system", "content": "You are a terse assistant."}]
for user_text in ["Hi", "What is 2+2?", "And times 10?"]:
    messages.append({"role": "user", "content": user_text})
    r = client.chat.completions.create(model="openai/gpt-4o-mini",
                                       messages=messages, max_tokens=50,
                                       extra_headers=HEADERS)
    reply = r.choices[0].message.content
    print("user:", user_text, "| assistant:", reply)
    messages.append({"role": "assistant", "content": reply})
```

### Fallback + provider routing (extra_body)

```python
resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "Hello"}],
    extra_body={
        "models": ["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6"],
        "provider": {"sort": "price", "allow_fallbacks": True},
    },
    extra_headers=HEADERS,
)
print(resp.choices[0].message.content)
```

## B. Raw requests (full control + error-in-200 handling)

```python
import os, time, requests

KEY = os.environ["OPENROUTER_API_KEY"]
URL = "https://openrouter.ai/api/v1/chat/completions"
H = {
    "Authorization": f"Bearer {KEY}",
    "Content-Type": "application/json",
    "HTTP-Referer": "https://agentilab.example",
    "X-Title": "AgentiLab",
}

def chat(messages, model="openai/gpt-4o-mini", max_tokens=256, retries=4):
    payload = {"model": model, "messages": messages, "max_tokens": max_tokens}
    for attempt in range(retries):
        r = requests.post(URL, headers=H, json=payload, timeout=60)
        if r.status_code in (429,) or r.status_code >= 500:
            time.sleep(2 ** attempt)
            continue
        data = r.json()
        if isinstance(data, dict) and data.get("error"):
            raise RuntimeError(data["error"]["message"])   # incl. error-in-200
        r.raise_for_status()
        return data["choices"][0]["message"]["content"]
    raise RuntimeError("retries exhausted")

print(chat([{"role": "user", "content": "Hello from raw requests"}]))
```

## C. List models and pick the cheapest

```python
import os, requests

KEY = os.environ["OPENROUTER_API_KEY"]
data = requests.get("https://openrouter.ai/api/v1/models",
                    headers={"Authorization": f"Bearer {KEY}"}, timeout=60).json()["data"]

cheapest = min(data, key=lambda m: float(m["pricing"]["prompt"]) + float(m["pricing"]["completion"]))
print("cheapest:", cheapest["id"])
```

## D. Track spend after a call

```python
r = client.chat.completions.create(model="openai/gpt-4o-mini",
                                   messages=[{"role": "user", "content": "Hi"}],
                                   max_tokens=20, extra_headers=HEADERS)
import requests
stats = requests.get("https://openrouter.ai/api/v1/generation",
                     headers={"Authorization": f"Bearer {KEY}"},
                     params={"id": r.id}, timeout=30).json()
print("cost:", stats["data"].get("total_cost"))
```

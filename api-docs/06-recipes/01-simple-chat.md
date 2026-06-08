# Recipe: Simple Chat

A minimal, complete, runnable chat program in three languages. Reads the key from the environment.

## Python (OpenAI SDK)

```python
import os
from openai import OpenAI

client = OpenAI(base_url="https://openrouter.ai/api/v1",
                api_key=os.environ["OPENROUTER_API_KEY"])

def ask(question: str) -> str:
    resp = client.chat.completions.create(
        model="openai/gpt-4o-mini",
        messages=[{"role": "user", "content": question}],
        max_tokens=256,
        extra_headers={"HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"},
    )
    return resp.choices[0].message.content

if __name__ == "__main__":
    print(ask("Give me a one-line tip for writing clean code."))
```

Run:

```bash
pip install openai
export OPENROUTER_API_KEY="sk-or-v1-..."
python chat.py
```

## Interactive REPL (Python)

```python
import os
from openai import OpenAI

client = OpenAI(base_url="https://openrouter.ai/api/v1",
                api_key=os.environ["OPENROUTER_API_KEY"])

messages = [{"role": "system", "content": "You are a concise assistant."}]
print("Chat (Ctrl-C to quit)")
try:
    while True:
        user = input("you> ").strip()
        if not user:
            continue
        messages.append({"role": "user", "content": user})
        r = client.chat.completions.create(model="openai/gpt-4o-mini",
                                           messages=messages, max_tokens=300)
        reply = r.choices[0].message.content
        print("bot>", reply)
        messages.append({"role": "assistant", "content": reply})
except KeyboardInterrupt:
    print("\nbye")
```

## JavaScript (OpenAI SDK)

```javascript
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: { "HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab" },
});

const resp = await client.chat.completions.create({
  model: "openai/gpt-4o-mini",
  messages: [{ role: "user", content: "Give me a one-line tip for writing clean code." }],
  max_tokens: 256,
});
console.log(resp.choices[0].message.content);
```

## curl

```bash
curl https://openrouter.ai/api/v1/chat/completions \
  -H "Authorization: Bearer $OPENROUTER_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"openai/gpt-4o-mini",
       "messages":[{"role":"user","content":"One tip for clean code?"}],
       "max_tokens":256}'
```

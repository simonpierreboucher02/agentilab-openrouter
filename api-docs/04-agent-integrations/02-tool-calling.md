# Tool Calling

OpenRouter supports OpenAI-style tool (function) calling via `tools` and `tool_choice`. The model can request a tool call; you execute it and feed the result back.

> Tool support varies by model. Use a model known to support tools (e.g. `openai/gpt-4o-mini`, `anthropic/claude-sonnet-4-6`). Set `provider.require_parameters: true` to avoid providers that drop `tools`.

## The loop

```mermaid
sequenceDiagram
    participant App
    participant OR as OpenRouter
    App->>OR: messages + tools (tool_choice=auto)
    OR-->>App: assistant message with tool_calls
    App->>App: execute the tool locally
    App->>OR: append tool result (role=tool)
    OR-->>App: final assistant answer
```

## Full example (Python)

```python
import os, json
from openai import OpenAI

client = OpenAI(base_url="https://openrouter.ai/api/v1",
                api_key=os.environ["OPENROUTER_API_KEY"])
HEADERS = {"HTTP-Referer": "https://agentilab.example", "X-Title": "AgentiLab"}

# 1. Define the tool
tools = [{
    "type": "function",
    "function": {
        "name": "get_weather",
        "description": "Get the current weather for a city.",
        "parameters": {
            "type": "object",
            "properties": {"city": {"type": "string", "description": "City name"}},
            "required": ["city"],
        },
    },
}]

# 2. Local implementation
def get_weather(city: str) -> dict:
    return {"city": city, "temp_c": 21, "conditions": "sunny"}

messages = [{"role": "user", "content": "What's the weather in Paris?"}]

# 3. First call - model may request the tool
resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=messages,
    tools=tools,
    tool_choice="auto",
    extra_headers=HEADERS,
)
msg = resp.choices[0].message
messages.append(msg.model_dump())

# 4. Execute requested tool calls
if msg.tool_calls:
    for call in msg.tool_calls:
        args = json.loads(call.function.arguments)
        if call.function.name == "get_weather":
            result = get_weather(**args)
            messages.append({
                "role": "tool",
                "tool_call_id": call.id,
                "content": json.dumps(result),
            })

    # 5. Second call - model produces final answer using tool output
    final = client.chat.completions.create(
        model="openai/gpt-4o-mini",
        messages=messages,
        extra_headers=HEADERS,
    )
    print(final.choices[0].message.content)
else:
    print(msg.content)
```

## tool_choice options

| Value | Behavior |
|-------|----------|
| `"auto"` | Model decides whether to call a tool |
| `"none"` | Never call tools (plain completion) |
| `"required"` | Must call at least one tool |
| `{"type":"function","function":{"name":"get_weather"}}` | Force a specific tool |

## JavaScript sketch

```javascript
const resp = await client.chat.completions.create({
  model: "openai/gpt-4o-mini",
  messages,
  tools,
  tool_choice: "auto",
});
const msg = resp.choices[0].message;
if (msg.tool_calls) {
  for (const call of msg.tool_calls) {
    const args = JSON.parse(call.function.arguments);
    const result = getWeather(args.city);
    messages.push(msg, {
      role: "tool",
      tool_call_id: call.id,
      content: JSON.stringify(result),
    });
  }
  const final = await client.chat.completions.create({ model: "openai/gpt-4o-mini", messages });
  console.log(final.choices[0].message.content);
}
```

## Tips

- Append the assistant message (with `tool_calls`) to history before adding `tool` results.
- Match each `tool` message's `tool_call_id` to the originating call.
- Validate/parse `arguments` (it is a JSON string).
- Cap `max_tokens` and loop a bounded number of rounds.

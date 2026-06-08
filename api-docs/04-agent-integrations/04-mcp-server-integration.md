# MCP Server Integration

AgentiLab ships an **MCP (Model Context Protocol) server** for OpenRouter so MCP-capable agents (Claude Desktop, IDE agents, custom hosts) can call OpenRouter as a set of tools. The server reads `OPENROUTER_API_KEY` from the environment.

See the bundled `mcp/` folder for source, the prebuilt server, and `install.sh`.

## Tools exposed

| Tool | Maps to | Purpose |
|------|---------|---------|
| `openrouter_chat` | `POST /chat/completions` | Run a chat completion (model, messages, max_tokens, models fallback, provider). |
| `openrouter_models` | `GET /models` | List available models with pricing/context. |
| `openrouter_model_endpoints` | `GET /models/{author}/{slug}/endpoints` | Per-provider pricing/limits for one model. |
| `openrouter_key` | `GET /key` | Key usage, limit, remaining. |
| `openrouter_credits` | `GET /credits` | Account credit totals. |
| `openrouter_request` | any endpoint | Generic passthrough (method + path + body). |

## Install (prebuilt + install.sh)

```bash
# From the mcp/ folder shipped with this documentation
./install.sh
export OPENROUTER_API_KEY="sk-or-v1-..."
```

`install.sh` sets up dependencies and the prebuilt server so agents can run it without a full toolchain.

## Configure an MCP host

Add the server to your MCP client config (e.g. `claude_desktop_config.json` or an IDE's MCP settings):

```json
{
  "mcpServers": {
    "openrouter": {
      "command": "node",
      "args": ["/absolute/path/to/mcp/dist/server.js"],
      "env": {
        "OPENROUTER_API_KEY": "sk-or-v1-..."
      }
    }
  }
}
```

> Use an absolute path to the prebuilt entrypoint produced by `install.sh`. The exact `command`/`args` depend on the bundled build; check the `mcp/` README.

## Example tool calls (conceptual)

`openrouter_models`:

```json
{ "name": "openrouter_models", "arguments": {} }
```

`openrouter_chat`:

```json
{
  "name": "openrouter_chat",
  "arguments": {
    "model": "openai/gpt-4o-mini",
    "messages": [{"role": "user", "content": "Summarize MCP in one line."}],
    "max_tokens": 64,
    "models": ["openai/gpt-4o-mini", "anthropic/claude-sonnet-4-6"]
  }
}
```

`openrouter_request` (generic):

```json
{
  "name": "openrouter_request",
  "arguments": {
    "method": "GET",
    "path": "/generation",
    "query": {"id": "gen-abc123"}
  }
}
```

## Why an MCP server

- Lets agents discover and call OpenRouter without bespoke HTTP code.
- Centralizes auth (`OPENROUTER_API_KEY`) and ranking headers.
- Exposes cost/credit tools so agents can budget themselves.

## Security

- The server holds the key; never expose it to the model context.
- Run it locally or in a trusted backend.
- Consider a per-key credit limit for agent workloads.

See `05-production-patterns/04-security-and-keys.md`.

> Verification needed: confirm the exact bundled entrypoint, build output path, and tool argument schemas in the `mcp/` folder.

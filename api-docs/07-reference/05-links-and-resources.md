# Links and Resources

## Official OpenRouter

| Resource | URL |
|----------|-----|
| Documentation | <https://openrouter.ai/docs> |
| Models catalog (browse + pricing) | <https://openrouter.ai/models> |
| API keys dashboard | <https://openrouter.ai/keys> |
| Credits / billing | <https://openrouter.ai/credits> |
| Home | <https://openrouter.ai> |

## API endpoints (this doc)

| Endpoint | Doc |
|----------|-----|
| `POST /chat/completions` | `02-api-reference/01-chat-completions.md` |
| `POST /completions` | `02-api-reference/03-completions.md` |
| `GET /models` | `02-api-reference/02-models.md` |
| `GET /models/{author}/{slug}/endpoints` | `02-api-reference/02-models.md` |
| `GET /key`, `GET /credits` | `02-api-reference/04-key-and-credits.md` |
| `GET /generation?id=` | `02-api-reference/05-generation-stats.md` |
| Full catalog | `02-api-reference/09-all-endpoints.md` |

## SDKs and integrations

| Tool | URL | Notes |
|------|-----|-------|
| OpenAI Python SDK | <https://github.com/openai/openai-python> | Set `base_url` to OpenRouter |
| OpenAI Node SDK | <https://github.com/openai/openai-node> | Set `baseURL` to OpenRouter |
| OpenRouter Vercel AI SDK provider | `@openrouter/ai-sdk-provider` (npm) | For the Vercel AI SDK |
| LangChain | <https://python.langchain.com> | `ChatOpenAI` with OpenRouter base URL |
| LlamaIndex | <https://docs.llamaindex.ai> | OpenAI-compatible LLM with `api_base` |

## Install commands

```bash
pip install openai requests            # Python
npm install openai                     # JavaScript / TypeScript
npm install @openrouter/ai-sdk-provider ai   # Vercel AI SDK
```

## AgentiLab docs (this set)

| Topic | Path |
|-------|------|
| Start here | `README.md` |
| Overview | `00-overview/` |
| Getting started | `01-getting-started/` |
| API reference | `02-api-reference/` |
| Code examples | `03-code-examples/` |
| Agent integrations | `04-agent-integrations/` |
| Production patterns | `05-production-patterns/` |
| Recipes | `06-recipes/` |
| Reference | `07-reference/` |
| MCP server | `04-agent-integrations/04-mcp-server-integration.md` + `mcp/` folder |

## Environment

```bash
export OPENROUTER_API_KEY="sk-or-v1-..."
export OPENROUTER_BASE_URL="https://openrouter.ai/api/v1"
```

> Verification needed: package names and SDK details evolve; confirm with <https://openrouter.ai/docs> and each package's registry page.

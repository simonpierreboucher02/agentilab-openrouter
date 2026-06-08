<div align="center">

# OpenRouter

### A unified, OpenAI-compatible gateway to 300+ LLMs from many providers (OpenAI, Anthropic, Google, Meta, DeepSeek, Mistral, and more) behind one API key — with automatic provider routing, fallbacks, model/price discovery, and usage/credit tracking.

![Provider](https://img.shields.io/badge/provider-OpenRouter-6E56CF)
![Docs](https://img.shields.io/badge/docs-45_pages-blue)
![MCP tools](https://img.shields.io/badge/MCP_tools-6-22C55E)
![Skill](https://img.shields.io/badge/skill-3_recipes-F97316)
![API docs](https://img.shields.io/badge/API-✓-success)
![MCP server](https://img.shields.io/badge/MCP-✓-success)
![Agent skill](https://img.shields.io/badge/Skill-✓-success)

</div>

---

> **Author:** [Simon-Pierre Boucher](https://github.com/simonpierreboucher02) · spbou4@icloud.com
> Part of the **[AgentiLab](https://www.agentilab.ai)** provider knowledge base.

**Categories:** LLM Gateways · AI Model Providers

**Tags:** `llm` `gateway` `router` `openai-compatible` `chat` `models` `fallback` `agents`

This repository bundles everything an AI agent (or a developer) needs to use the
**OpenRouter** API: human-readable **documentation**, a ready-to-run **MCP server**, and a
packaged **agent skill**.

## 📊 At a glance

| Asset | Contents |
|-------|----------|
| 📚 **API docs** | 45 markdown pages |
| 🔌 **MCP server** | 6 tools · 29 TypeScript files |
| 🧠 **Agent skill** | 3 recipes · 2 prompts |
| 🗂️ **Total files** | 104 |
| 🔑 **Env vars** | `OPENROUTER_API_KEY` |
| 🛡️ **Auth** | Bearer token (Authorization header). Optional HTTP-Referer / X-Title headers for app ranking. |
| 💳 **Pricing** | Usage-based, billed per token by model; many models offer a free tier |

## 📦 What's inside

### 📚 `api-docs/` — Documentation
Structured, example-rich docs covering overview, getting started, the full API
reference, code examples, agent integrations, production patterns and recipes.
Start at [`api-docs/README.md`](api-docs/README.md).

### 🔌 `mcp/` — Model Context Protocol server
A typed MCP server exposing OpenRouter as agent tools:

`openrouter_chat` · `openrouter_models` · `openrouter_model_endpoints` · `openrouter_key` · `openrouter_credits` · `openrouter_request`

Install, configuration and a tools reference live in
[`mcp/README.md`](mcp/README.md) and [`mcp/docs/`](mcp/docs).
Drop-in client config: [`mcp/examples/claude-desktop-config.json`](mcp/examples/claude-desktop-config.json).

### 🧠 `skill/` — Agent skill
A portable skill (recipes, prompts, reference and evaluation tests) that teaches
an agent how to use OpenRouter effectively. See [`skill/SKILL.md`](skill/SKILL.md).

## 🚀 Quick start (MCP server)

```bash
cd mcp/server
npm install
cp .env.example .env        # set OPENROUTER_API_KEY
npm run build && npm start
```

Then point any MCP client (e.g. Claude Desktop) at the server using the example config.

## 🔗 Links

- 🌐 Website: https://openrouter.ai
- 📖 Official docs: https://openrouter.ai/docs
- 🧪 AgentiLab: https://www.agentilab.ai

## 👤 Author

**Simon-Pierre Boucher**
GitHub: [@simonpierreboucher02](https://github.com/simonpierreboucher02) · Email: spbou4@icloud.com

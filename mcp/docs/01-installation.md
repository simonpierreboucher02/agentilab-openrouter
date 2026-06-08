# 01 — Installation

This guide installs the **OpenRouter MCP server** and connects it to an MCP client (Claude Desktop, Claude Code, etc.). There is **no `git clone`** — you install straight from AgentiLab.

---

## Prerequisites

| Requirement | Notes |
|-------------|-------|
| **Node.js 18+** | Required for both install paths. Check with `node --version`. |
| **An OpenRouter API key** | Format `sk-or-v1-...`. See below. |
| **An MCP client** | Claude Desktop, Claude Code, or any MCP-capable host. |

---

## Step 1 — Get an OpenRouter API key

1. Go to **<https://openrouter.ai/keys>**.
2. Sign in (or create an account).
3. Click **Create Key**, give it a label (e.g. `agentilab-mcp`), and optionally set a credit limit.
4. Copy the key — it looks like `sk-or-v1-xxxxxxxx...`. **Store it securely**; you will not be able to view it again.

> You will reference this key via the `OPENROUTER_API_KEY` environment variable. Never paste it into a file committed to version control. Use the placeholder `your_api_key` in shared configs.

Optionally add credits at **<https://openrouter.ai/credits>**. Free models (`:free` suffix) work without credits, subject to rate limits.

---

## Step 2 — Install the server

### Option A — Prebuilt bundle (Node only)

The fastest path. Downloads a single self-contained ES module.

```bash
curl -fsSL https://www.agentilab.ai/prebuilt/openrouter.mjs -o openrouter.mjs
```

Verify it runs (it will wait for MCP stdio input — press Ctrl-C to exit):

```bash
OPENROUTER_API_KEY=your_api_key node openrouter.mjs
```

No dependency install, no build step. Just Node.

### Option B — Source install (build from TypeScript)

Use this if you want the full source tree and a conventional `dist/index.js` build.

```bash
curl -fsSL https://www.agentilab.ai/fetch/openrouter/install.sh | bash
```

The installer will:

1. Fetch the TypeScript source into a working directory.
2. Run the dependency install (`npm install` or equivalent).
3. Build the project, producing **`dist/index.js`**.

After it finishes, note the absolute path to `dist/index.js` — you will use it in your client config.

---

## Step 3 — Smoke test

Confirm the server starts and your key is accepted. A quick way is to start it with a valid key and watch for a clean startup (no auth error). If `LOG_LEVEL=debug`, you will see initialization logs (with the key redacted).

```bash
OPENROUTER_API_KEY=your_api_key LOG_LEVEL=debug node dist/index.js
```

If you see a `401` related message, your key is missing or invalid — recheck Step 1.

---

## Step 4 — Connect to your MCP client

### Claude Desktop

Edit `claude_desktop_config.json`:

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "openrouter": {
      "command": "node",
      "args": ["dist/index.js"],
      "env": {
        "OPENROUTER_API_KEY": "your_api_key"
      }
    }
  }
}
```

Restart Claude Desktop. The `openrouter` tools should appear in the tool list.

### Claude Code

Use the MCP add command, or edit your project/user MCP config to point at the same `command`/`args`/`env`. See [Configuration](02-configuration.md) for per-client details.

---

## Step 5 — Verify the tools

Ask your agent to call `openrouter_key` (no arguments). A successful response returns your key label, usage, limit, and remaining balance — confirming the full chain works.

```json
{ "name": "openrouter_key", "arguments": {} }
```

---

## Next steps

- [02 — Configuration](02-configuration.md) — all env vars, per-client setup, referer/title.
- [03 — Tools Reference](03-tools-reference.md) — the 6 tools in detail.

> Verification needed: confirm the install URLs and key-creation flow with <https://openrouter.ai/docs>.

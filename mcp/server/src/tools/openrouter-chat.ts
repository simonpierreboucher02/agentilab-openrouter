// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OpenRouterClient, JsonBody } from "../openrouter-client.js";
import { chatInputSchema, chatInputRawShape } from "../schemas/chat.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Generate a chat completion via OpenRouter's OpenAI-compatible Chat Completions API (POST /chat/completions),",
  "routing across 300+ models from many providers.",
  "Provide `model` in 'author/model' form (default 'openai/gpt-4o-mini'); append ':free' for free variants",
  "(e.g. 'moonshotai/kimi-k2.6:free'). `messages` is a list of {role, content}.",
  "Supports max_tokens, temperature, top_p, stream, a `models` fallback list (tried in order), and `provider` routing prefs.",
  "Returns the model's choices and token usage. COST NOTE: paid models make a real, BILLED API call;",
  "prefer cheap models like 'openai/gpt-4o-mini' (or a ':free' model) and set max_tokens for short replies.",
].join(" ");

/**
 * Pure tool handler — validates input, calls the client, and returns MCP tool
 * content. Exported for testing.
 */
export async function handleChat(client: OpenRouterClient, args: unknown) {
  try {
    const params = validateInput(chatInputSchema, args, "openrouter_chat");
    const result = await client.chat(params as unknown as JsonBody);
    return toToolContent(result, `model "${params.model}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: OpenRouterClient): void {
  server.registerTool(
    "openrouter_chat",
    {
      description: DESCRIPTION,
      inputSchema: chatInputRawShape,
    },
    (args: unknown) => handleChat(client, args),
  );
}

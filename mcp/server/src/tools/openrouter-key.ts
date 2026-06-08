// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OpenRouterClient } from "../openrouter-client.js";
import { keyInputSchema, keyInputRawShape } from "../schemas/key.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Retrieve info about the current API key (GET /key): label, usage, limit,",
  "limit_remaining, and is_free_tier. Takes no parameters. This endpoint is FREE.",
].join(" ");

export async function handleKey(client: OpenRouterClient, args: unknown) {
  try {
    validateInput(keyInputSchema, args, "openrouter_key");
    const result = await client.key();
    return toToolContent(result, "key info");
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: OpenRouterClient): void {
  server.registerTool(
    "openrouter_key",
    {
      description: DESCRIPTION,
      inputSchema: keyInputRawShape,
    },
    (args: unknown) => handleKey(client, args),
  );
}

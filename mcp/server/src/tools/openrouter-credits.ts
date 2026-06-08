// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OpenRouterClient } from "../openrouter-client.js";
import {
  creditsInputSchema,
  creditsInputRawShape,
} from "../schemas/credits.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Retrieve the account credit balance (GET /credits): total_credits and total_usage.",
  "Takes no parameters. This endpoint is FREE.",
].join(" ");

export async function handleCredits(client: OpenRouterClient, args: unknown) {
  try {
    validateInput(creditsInputSchema, args, "openrouter_credits");
    const result = await client.credits();
    return toToolContent(result, "credits");
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: OpenRouterClient): void {
  server.registerTool(
    "openrouter_credits",
    {
      description: DESCRIPTION,
      inputSchema: creditsInputRawShape,
    },
    (args: unknown) => handleCredits(client, args),
  );
}

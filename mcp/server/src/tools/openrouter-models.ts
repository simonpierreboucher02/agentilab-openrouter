// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OpenRouterClient } from "../openrouter-client.js";
import {
  modelsInputSchema,
  modelsInputRawShape,
} from "../schemas/models.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "List the full OpenRouter model catalog (GET /models): ~345 models with id, name,",
  "context_length, and pricing (prompt/completion per token). Takes no parameters.",
  "Use the returned `id` (e.g. 'openai/gpt-4o-mini') as the `model` for openrouter_chat. This endpoint is FREE.",
].join(" ");

export async function handleModels(client: OpenRouterClient, args: unknown) {
  try {
    validateInput(modelsInputSchema, args, "openrouter_models");
    const result = await client.models();
    return toToolContent(result, "models list");
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: OpenRouterClient): void {
  server.registerTool(
    "openrouter_models",
    {
      description: DESCRIPTION,
      inputSchema: modelsInputRawShape,
    },
    (args: unknown) => handleModels(client, args),
  );
}

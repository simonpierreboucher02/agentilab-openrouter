// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OpenRouterClient } from "../openrouter-client.js";
import {
  modelEndpointsInputSchema,
  modelEndpointsInputRawShape,
} from "../schemas/model-endpoints.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "List the providers and per-provider pricing for a single model",
  "(GET /models/{author}/{slug}/endpoints). Split the model id around the slash:",
  "for 'openai/gpt-4o-mini' use author='openai', slug='gpt-4o-mini'.",
  "Useful for comparing provider routing, context limits, and cost. This endpoint is FREE.",
].join(" ");

export async function handleModelEndpoints(
  client: OpenRouterClient,
  args: unknown,
) {
  try {
    const params = validateInput(
      modelEndpointsInputSchema,
      args,
      "openrouter_model_endpoints",
    );
    const result = await client.modelEndpoints(params.author, params.slug);
    return toToolContent(result, `model "${params.author}/${params.slug}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: OpenRouterClient): void {
  server.registerTool(
    "openrouter_model_endpoints",
    {
      description: DESCRIPTION,
      inputSchema: modelEndpointsInputRawShape,
    },
    (args: unknown) => handleModelEndpoints(client, args),
  );
}

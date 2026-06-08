// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { OpenRouterClient } from "../openrouter-client.js";
import {
  requestInputSchema,
  requestInputRawShape,
} from "../schemas/request.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Generic OpenRouter request — call ANY OpenRouter v1 endpoint not covered by a dedicated tool.",
  "Provide `path` (segment after the base URL, starting with '/'), optional `method` (default 'GET'),",
  "and optional `body`. The Authorization header is added automatically. Examples:",
  "{ method:'GET', path:'/generation?id=gen-...' } to fetch stats/cost for a past generation;",
  "{ method:'POST', path:'/completions', body:{ model:'openai/gpt-4o-mini', prompt:'hello' } } for the legacy text-completions endpoint.",
  "Use a dedicated tool when one exists.",
].join(" ");

export async function handleRequest(client: OpenRouterClient, args: unknown) {
  try {
    const params = validateInput(requestInputSchema, args, "openrouter_request");
    const result = await client.requestEndpoint({
      method: params.method,
      path: params.path,
      ...(params.body !== undefined ? { body: params.body } : {}),
    });
    return toToolContent(result, `${params.method} "${params.path}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: OpenRouterClient): void {
  server.registerTool(
    "openrouter_request",
    { description: DESCRIPTION, inputSchema: requestInputRawShape },
    (args: unknown) => handleRequest(client, args),
  );
}

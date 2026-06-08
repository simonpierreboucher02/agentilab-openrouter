/**
 * MCP server assembly.
 *
 * NOTE: MCP SDK import paths may differ by @modelcontextprotocol/sdk version;
 * adjust imports if your installed version differs.
 *
 * Tool-module convention (followed by src/tools/*):
 *   Each tool module exports a `register(server: McpServer, client:
 *   OpenRouterClient)` function that registers exactly one tool on the provided
 *   server instance. This file imports those `register` functions and invokes
 *   each one.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import type { OpenRouterClient } from "./openrouter-client.js";
import { logger } from "./logger.js";

import { register as registerChat } from "./tools/openrouter-chat.js";
import { register as registerModels } from "./tools/openrouter-models.js";
import { register as registerModelEndpoints } from "./tools/openrouter-model-endpoints.js";
import { register as registerKey } from "./tools/openrouter-key.js";
import { register as registerCredits } from "./tools/openrouter-credits.js";
import { register as registerRequest } from "./tools/openrouter-request.js";

export const SERVER_NAME = "openrouter-mcp";
export const SERVER_VERSION = "1.0.0";

/**
 * Create and configure an {@link McpServer} with all OpenRouter tools
 * registered against the supplied client.
 */
export function createServer(client: OpenRouterClient): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Each register() attaches one tool to the server.
  registerChat(server, client);
  registerModels(server, client);
  registerModelEndpoints(server, client);
  registerKey(server, client);
  registerCredits(server, client);
  registerRequest(server, client);

  logger.info("tools registered", {
    server: SERVER_NAME,
    version: SERVER_VERSION,
    tools: [
      "openrouter_chat",
      "openrouter_models",
      "openrouter_model_endpoints",
      "openrouter_key",
      "openrouter_credits",
      "openrouter_request",
    ],
  });

  return server;
}

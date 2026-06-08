/**
 * Barrel module for all OpenRouter MCP tools.
 *
 * Each tool module exports:
 *   - `handle<Name>(client, args)` — a pure, testable handler that validates
 *     input, calls the OpenRouter client, and returns MCP tool content (or a
 *     redacted `toToolError` result on failure).
 *   - `register(server, client)` — binds the tool onto an McpServer instance.
 *
 * Import the pure handlers from here for unit testing, and the `register`
 * functions (via ./server.ts) when assembling the live server.
 */

export {
  handleChat,
  register as registerChat,
} from "./tools/openrouter-chat.js";
export {
  handleModels,
  register as registerModels,
} from "./tools/openrouter-models.js";
export {
  handleModelEndpoints,
  register as registerModelEndpoints,
} from "./tools/openrouter-model-endpoints.js";
export {
  handleKey,
  register as registerKey,
} from "./tools/openrouter-key.js";
export {
  handleCredits,
  register as registerCredits,
} from "./tools/openrouter-credits.js";
export {
  handleRequest,
  register as registerRequest,
} from "./tools/openrouter-request.js";

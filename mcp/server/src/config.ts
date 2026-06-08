/**
 * Configuration loading for the OpenRouter MCP server.
 *
 * Reads runtime configuration from environment variables. `loadConfig()` throws
 * a clear error when the required `OPENROUTER_API_KEY` is missing so that
 * startup fails fast with an actionable message.
 */

export type Config = {
  apiKey: string;
  baseUrl: string;
  referer?: string;
  title?: string;
  timeoutMs: number;
  maxRetries: number;
};

const DEFAULT_BASE_URL = "https://openrouter.ai/api/v1";
const DEFAULT_TITLE = "AgentiLab";
const DEFAULT_TIMEOUT_MS = 60000;
const DEFAULT_MAX_RETRIES = 3;

/**
 * Parse a non-negative integer from an environment variable, falling back to a
 * default when unset or invalid (non-numeric / negative).
 */
function parseIntEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === "") {
    return fallback;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || !Number.isInteger(parsed) || parsed < 0) {
    throw new Error(
      `Invalid value for ${name}: "${raw}". Expected a non-negative integer.`,
    );
  }
  return parsed;
}

/**
 * Load and validate configuration from the process environment.
 *
 * @throws Error when `OPENROUTER_API_KEY` is missing/empty.
 */
export function loadConfig(): Config {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "Missing required environment variable OPENROUTER_API_KEY. " +
        "Set it to your OpenRouter API key (see .env.example).",
    );
  }

  const baseUrlRaw = process.env.OPENROUTER_API_BASE_URL?.trim();
  const baseUrl =
    baseUrlRaw && baseUrlRaw.length > 0 ? baseUrlRaw : DEFAULT_BASE_URL;
  // Normalize: strip a single trailing slash so endpoint joins are predictable.
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");

  const referer = process.env.OPENROUTER_REFERER?.trim();

  const titleRaw = process.env.OPENROUTER_TITLE?.trim();
  const title = titleRaw && titleRaw.length > 0 ? titleRaw : DEFAULT_TITLE;

  return {
    apiKey,
    baseUrl: normalizedBaseUrl,
    ...(referer && referer.length > 0 ? { referer } : {}),
    title,
    timeoutMs: parseIntEnv("OPENROUTER_TIMEOUT_MS", DEFAULT_TIMEOUT_MS),
    maxRetries: parseIntEnv("OPENROUTER_MAX_RETRIES", DEFAULT_MAX_RETRIES),
  };
}

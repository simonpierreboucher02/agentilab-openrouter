/**
 * Typed HTTP client for the OpenRouter API.
 *
 * Wraps the documented v1 endpoints using the global `fetch`. Each request is
 * wrapped with a timeout and a retry policy. Non-2xx responses (or bodies
 * carrying an `error` object) are converted into typed errors via
 * `mapHttpError`.
 *
 * Auth model (important): OpenRouter authenticates via an `Authorization:
 * Bearer <key>` HEADER (NOT a query-string parameter). Chat uses POST with a
 * JSON body; catalog/info endpoints use GET. Optional `HTTP-Referer` and
 * `X-Title` headers (for app ranking on openrouter.ai) are sent when configured.
 *
 * Error semantics: OpenRouter returns errors as `{"error":{"message","code"}}`.
 * We check `!response.ok` first; we ALSO treat a 2xx body that nonetheless
 * carries a top-level `error` object as an error — this catches provider-side
 * routing failures (e.g. "Provider returned error", "No endpoints found for
 * <model>") that OpenRouter can return with an HTTP 200.
 */

import type { Config } from "./config.js";
import {
  mapHttpError,
  OpenRouterTimeoutError,
  OpenRouterError,
} from "./errors.js";
import { logger } from "./logger.js";
import { withTimeout } from "./utils/timeout.js";
import { withRetry } from "./utils/retry.js";

/* -------------------------------------------------------------------------- */
/* Request/response types                                                      */
/* -------------------------------------------------------------------------- */

/** A JSON request body. Kept broad since the tool layer validates shapes. */
export type JsonBody = Record<string, unknown>;

export type HttpMethod = "GET" | "POST";

export interface GenericRequestParams {
  /** HTTP method (defaults to GET). */
  method?: HttpMethod;
  /** Endpoint path after the base URL, e.g. "/generation?id=gen-..." or "/completions". */
  path: string;
  /** JSON request body (POST only). */
  body?: JsonBody;
}

/**
 * OpenRouter responses are JSON objects (or, for listings, an object whose
 * `data` field is an array). We keep response types broad (`unknown`) and pass
 * results through untouched, since the tool layer serializes them verbatim for
 * the agent.
 */
export type OpenRouterRecord = Record<string, unknown>;

/* -------------------------------------------------------------------------- */
/* Client                                                                      */
/* -------------------------------------------------------------------------- */

export class OpenRouterClient {
  private readonly cfg: Config;

  constructor(cfg: Config) {
    this.cfg = cfg;
  }

  /** Chat completions (OpenAI-compatible): POST /chat/completions. */
  chat(body: JsonBody): Promise<unknown> {
    return this.request<unknown>("POST", "/chat/completions", body);
  }

  /** List available models: GET /models. */
  models(): Promise<unknown> {
    return this.request<unknown>("GET", "/models");
  }

  /** List providers/pricing for a single model: GET /models/{author}/{slug}/endpoints. */
  modelEndpoints(author: string, slug: string): Promise<unknown> {
    const safeAuthor = encodeURIComponent(author);
    const safeSlug = encodeURIComponent(slug);
    return this.request<unknown>(
      "GET",
      `/models/${safeAuthor}/${safeSlug}/endpoints`,
    );
  }

  /** Current key info and usage: GET /key. */
  key(): Promise<unknown> {
    return this.request<unknown>("GET", "/key");
  }

  /** Credit balance/usage: GET /credits. */
  credits(): Promise<unknown> {
    return this.request<unknown>("GET", "/credits");
  }

  /**
   * Generic passthrough to ANY OpenRouter endpoint not covered by a dedicated
   * method (e.g. /generation?id=gen-..., /completions). `path` is the segment
   * after the base URL, including its leading slash. Defaults to GET.
   */
  requestEndpoint(p: GenericRequestParams): Promise<unknown> {
    const method = p.method ?? "GET";
    const path = p.path.startsWith("/") ? p.path : `/${p.path}`;
    return this.request<unknown>(method, path, p.body);
  }

  /* ----------------------------- internals ------------------------------- */

  private buildHeaders(method: HttpMethod): Record<string, string> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.cfg.apiKey}`,
      Accept: "application/json",
    };
    if (method === "POST") {
      headers["Content-Type"] = "application/json";
    }
    if (this.cfg.referer) {
      headers["HTTP-Referer"] = this.cfg.referer;
    }
    if (this.cfg.title) {
      headers["X-Title"] = this.cfg.title;
    }
    return headers;
  }

  private async request<T>(
    method: HttpMethod,
    path: string,
    body?: JsonBody,
  ): Promise<T> {
    const url = `${this.cfg.baseUrl}${path}`;
    const headers = this.buildHeaders(method);
    const serializedBody =
      method === "POST" && body !== undefined ? JSON.stringify(body) : undefined;

    return withRetry(
      async () => {
        logger.debug("openrouter request", { method, path });

        let response: Response;
        try {
          response = await withTimeout(
            `openrouter ${method} ${path}`,
            this.cfg.timeoutMs,
            (signal) =>
              fetch(url, {
                method,
                signal,
                headers,
                ...(serializedBody !== undefined ? { body: serializedBody } : {}),
              }),
          );
        } catch (err) {
          if (err instanceof OpenRouterError) {
            throw err;
          }
          // AbortError from the timeout helper, or a network failure.
          if (err instanceof Error && err.name === "AbortError") {
            throw new OpenRouterTimeoutError(
              `Request to ${path} timed out after ${this.cfg.timeoutMs}ms.`,
              { cause: err },
            );
          }
          throw new OpenRouterError(
            `Network error contacting OpenRouter ${path}: ${
              err instanceof Error ? err.message : String(err)
            }`,
            "network_error",
            { cause: err },
          );
        }

        const parsed = await this.parseBody(response);

        // 1) Non-2xx → map to a typed HTTP error.
        if (!response.ok) {
          throw mapHttpError(response.status, parsed);
        }

        // 2) Error-in-200: a body carrying a top-level `error` object. This is
        //    how OpenRouter surfaces provider-side routing failures.
        if (
          parsed &&
          typeof parsed === "object" &&
          !Array.isArray(parsed) &&
          (parsed as Record<string, unknown>).error
        ) {
          throw mapHttpError(response.status, parsed);
        }

        logger.debug("openrouter response", {
          method,
          path,
          status: response.status,
        });
        return parsed as T;
      },
      {
        maxRetries: this.cfg.maxRetries,
        isRetryable: (err) =>
          err instanceof OpenRouterError &&
          (err.code === "rate_limit_error" ||
            err.code === "server_error" ||
            err.code === "timeout_error" ||
            err.code === "network_error"),
      },
    );
  }

  private async parseBody(response: Response): Promise<unknown> {
    const text = await response.text();
    if (text.length === 0) {
      return undefined;
    }
    try {
      return JSON.parse(text);
    } catch {
      // Non-JSON body (rare); surface the raw text so error mapping can use it.
      return text;
    }
  }
}

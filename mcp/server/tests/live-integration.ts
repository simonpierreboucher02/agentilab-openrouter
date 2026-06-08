/**
 * Gated LIVE integration test for the OpenRouter MCP server.
 *
 * WARNING: This script makes REAL, BILLED calls to the OpenRouter API. It is
 * intentionally NOT part of `npm test` so the default suite stays offline,
 * deterministic, and free. The chat call here is kept TINY (max_tokens: 1) to
 * keep cost negligible; the other calls (models, key, credits) are FREE. Run it
 * explicitly:
 *
 *     OPENROUTER_API_KEY=your_api_key_here npm run test:live
 *
 * Behavior:
 *   - If `OPENROUTER_API_KEY` is not set, it prints a skip notice and exits 0
 *     (so it is safe to wire into CI without a key).
 *   - With a key set, it runs cheap checks via the tool handlers (models, key,
 *     credits, chat), plus a validation-error check and a bad-key redaction
 *     check. Exits 1 on any failure.
 *
 * Run with tsx (no build needed): `npm run test:live`.
 */

import { loadConfig } from "../src/config.js";
import { OpenRouterClient } from "../src/openrouter-client.js";
import {
  handleModels,
  handleKey,
  handleCredits,
  handleChat,
} from "../src/tools.js";

const KEY = process.env.OPENROUTER_API_KEY;

if (!KEY) {
  console.log(
    "test:live SKIPPED - OPENROUTER_API_KEY is not set. " +
      "Set it to run live API checks: OPENROUTER_API_KEY=your_api_key_here npm run test:live",
  );
  process.exit(0);
}

let pass = 0;
let fail = 0;

function ok(label: string, cond: boolean, detail = ""): void {
  if (cond) {
    console.log(`  [PASS] ${label} ${detail}`.trimEnd());
    pass++;
  } else {
    console.log(`  [FAIL] ${label} ${detail}`.trimEnd());
    fail++;
  }
}

function noLeak(label: string, payload: unknown): void {
  if (KEY && JSON.stringify(payload).includes(KEY)) {
    console.log(`  [FAIL] ${label}: API KEY LEAKED INTO OUTPUT`);
    fail++;
  }
}

function textOf(result: { content?: Array<{ text?: string }> }): string {
  return result?.content?.[0]?.text ?? "";
}

async function main(): Promise<void> {
  const cfg = loadConfig();
  const client = new OpenRouterClient(cfg);

  console.log("\n=== 1) openrouter_models (free) ===");
  {
    const r = await handleModels(client, {});
    const t = textOf(r);
    ok("isError falsy", !r.isError);
    if (!r.isError) {
      const d = JSON.parse(t) as { data?: unknown[] };
      ok("data is array", Array.isArray(d.data), `(${d.data?.length ?? "n/a"})`);
    } else {
      ok("error path exercised", true, `(${t.slice(0, 80)})`);
    }
    noLeak("models", r);
  }

  console.log("\n=== 2) openrouter_key (free) ===");
  {
    const r = await handleKey(client, {});
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 80)})`);
    noLeak("key", r);
  }

  console.log("\n=== 3) openrouter_credits (free) ===");
  {
    const r = await handleCredits(client, {});
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 80)})`);
    noLeak("credits", r);
  }

  console.log("\n=== 4) openrouter_chat (max_tokens: 1) ===");
  {
    const r = await handleChat(client, {
      model: "openai/gpt-4o-mini",
      messages: [{ role: "user", content: "hi" }],
      max_tokens: 1,
    });
    const t = textOf(r);
    ok("isError falsy", !r.isError, `(${t.slice(0, 80)})`);
    noLeak("chat", r);
  }

  console.log("\n=== 5) validation error (no API call) ===");
  {
    const r = await handleChat(client, {} as unknown as { messages: [] });
    ok("isError true on missing messages", r.isError === true);
    noLeak("validation-error", r);
  }

  console.log("\n=== 6) bad API key -> error, key redacted ===");
  {
    const bad = new OpenRouterClient({
      ...cfg,
      apiKey: "sk-or-v1-totally-invalid-key-0000000000",
      maxRetries: 0,
    });
    const r = await handleChat(bad, {
      model: "openai/gpt-4o-mini",
      messages: [{ role: "user", content: "hi" }],
      max_tokens: 1,
    });
    const t = textOf(r);
    ok("isError true on bad key", r.isError === true);
    ok(
      "invalid key redacted",
      !t.includes("sk-or-v1-totally-invalid-key-0000000000"),
    );
  }

  console.log(`\n======== RESULT: ${pass} passed, ${fail} failed ========`);
  process.exit(fail > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("live test crashed:", err?.message ?? err);
  process.exit(1);
});

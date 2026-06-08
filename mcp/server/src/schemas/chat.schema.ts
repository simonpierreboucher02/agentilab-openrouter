import { z } from "zod";
import { modelField, temperatureField } from "./common.js";

/** A single chat message. Content is accepted as a string. */
const messageSchema = z.object({
  role: z
    .enum(["system", "user", "assistant", "tool"])
    .describe("Message role: system, user, assistant, or tool."),
  content: z.string().describe("Message text content."),
});

/**
 * Input schema for the OpenRouter Chat Completions endpoint
 * (POST /chat/completions, OpenAI-compatible). Extra fields are passed through
 * to the API verbatim.
 */
export const chatInputSchema = z
  .object({
    model: modelField(
      "openai/gpt-4o-mini",
      "Model id in 'author/model' form, e.g. 'openai/gpt-4o-mini' (cheap default), 'anthropic/claude-sonnet-4-6', or a free model like 'moonshotai/kimi-k2.6:free'.",
    ),
    messages: z
      .array(messageSchema)
      .min(1, "at least one message is required")
      .describe("Conversation messages, in order. At least one is required."),
    max_tokens: z.coerce
      .number()
      .int("max_tokens must be an integer")
      .min(1, "max_tokens must be >= 1")
      .default(512)
      .describe("Maximum number of tokens to generate. Defaults to 512."),
    temperature: temperatureField(),
    top_p: z.coerce
      .number()
      .min(0)
      .max(1)
      .optional()
      .describe("Nucleus sampling probability mass 0-1. Optional."),
    stream: z
      .boolean()
      .optional()
      .describe("Whether to stream the response. Optional."),
    models: z
      .array(z.string())
      .optional()
      .describe(
        "Fallback model list (in 'author/model' form). If the primary model is unavailable, OpenRouter tries these in order. Optional.",
      ),
    provider: z
      .unknown()
      .optional()
      .describe(
        "Provider routing preferences object (e.g. { order: [...], allow_fallbacks: true }). Optional.",
      ),
  })
  .passthrough();

export type ChatInput = z.infer<typeof chatInputSchema>;
export const chatInputRawShape = chatInputSchema.shape;

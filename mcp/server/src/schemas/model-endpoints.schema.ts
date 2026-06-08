import { z } from "zod";

const SLUG_RE = /^[A-Za-z0-9._-]+$/;

/**
 * Input schema for the OpenRouter model-endpoints endpoint
 * (GET /models/{author}/{slug}/endpoints). A model id like
 * "openai/gpt-4o-mini" is split into `author` ("openai") and `slug`
 * ("gpt-4o-mini").
 */
export const modelEndpointsInputSchema = z.object({
  author: z
    .string()
    .min(1, "author is required")
    .regex(SLUG_RE, "author must contain only letters, digits, '.', '_', or '-'")
    .describe("Model author/namespace, e.g. 'openai' in 'openai/gpt-4o-mini'."),
  slug: z
    .string()
    .min(1, "slug is required")
    .regex(SLUG_RE, "slug must contain only letters, digits, '.', '_', or '-'")
    .describe("Model slug, e.g. 'gpt-4o-mini' in 'openai/gpt-4o-mini'."),
});

export type ModelEndpointsInput = z.infer<typeof modelEndpointsInputSchema>;
export const modelEndpointsInputRawShape = modelEndpointsInputSchema.shape;

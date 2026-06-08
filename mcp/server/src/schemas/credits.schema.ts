import { z } from "zod";

/**
 * Input schema for the OpenRouter credits endpoint (GET /credits). Takes no
 * parameters.
 */
export const creditsInputSchema = z.object({});

export type CreditsInput = z.infer<typeof creditsInputSchema>;
export const creditsInputRawShape = creditsInputSchema.shape;

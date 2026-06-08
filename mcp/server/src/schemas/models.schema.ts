import { z } from "zod";

/**
 * Input schema for the OpenRouter Models endpoint (GET /models). Takes no
 * parameters — it lists the full model catalog.
 */
export const modelsInputSchema = z.object({});

export type ModelsInput = z.infer<typeof modelsInputSchema>;
export const modelsInputRawShape = modelsInputSchema.shape;

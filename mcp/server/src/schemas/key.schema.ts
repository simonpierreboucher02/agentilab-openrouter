import { z } from "zod";

/**
 * Input schema for the OpenRouter key-info endpoint (GET /key). Takes no
 * parameters.
 */
export const keyInputSchema = z.object({});

export type KeyInput = z.infer<typeof keyInputSchema>;
export const keyInputRawShape = keyInputSchema.shape;

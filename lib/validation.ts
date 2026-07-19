// Zod schemas for API input validation.
import { z } from "zod";
import { COMPARISONS, ROLES } from "./domain";

export const readingInputSchema = z.object({
  cityId: z.string().min(1),
  sampledAt: z.string().min(1), // ISO date string (YYYY-MM-DD or full ISO)
  samplingPoint: z.string().trim().max(200).nullish(),
  notes: z.string().trim().max(2000).nullish(),
  values: z
    .array(
      z.object({
        parameterId: z.string().min(1),
        value: z.number().nullable(),
      }),
    )
    .default([]),
});
export type ReadingInput = z.infer<typeof readingInputSchema>;

export const cityInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  region: z.string().trim().max(120).nullish(),
  latitude: z.number().gte(-90).lte(90).nullish(),
  longitude: z.number().gte(-180).lte(180).nullish(),
  active: z.boolean().optional(),
});

export const parameterInputSchema = z.object({
  key: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9_]+$/, "key must be lowercase letters, digits, or underscores"),
  name: z.string().trim().min(1).max(120),
  unit: z.string().trim().min(1).max(40),
  minValue: z.number().nullish(),
  maxValue: z.number().nullish(),
  comparison: z.enum(COMPARISONS),
  required: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  active: z.boolean().optional(),
});

// On update, key is immutable (identifies the parameter), so it's omitted.
export const parameterUpdateSchema = parameterInputSchema.partial().omit({ key: true });

export const userCreateSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email(),
  password: z.string().min(6).max(200),
  role: z.enum(ROLES),
});

export const userUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  email: z.email().optional(),
  password: z.string().min(6).max(200).optional(),
  role: z.enum(ROLES).optional(),
});

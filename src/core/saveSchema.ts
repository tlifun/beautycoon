import Decimal from 'break_eternity.js';
import { z } from 'zod';

/** Decimal values are stored as strings so huge numbers survive JSON. */
const DecimalString = z
  .string()
  .regex(/^[\d.]*e?[\d.e+-]*$/i)
  .refine((s) => /\d/.test(s) && !new Decimal(s).isNan(), 'not a number')
  .refine((s) => new Decimal(s).gte(0), 'negative');
const Level = z.number().int().nonnegative();
const Count = z.number().nonnegative();

export const SaveV1Schema = z.object({
  schemaVersion: z.literal(1),
  gold: DecimalString,
  totalEarned: DecimalString,
  workers: Level,
  equipmentLevel: Level,
  marketingLevel: Level,
  priceLevel: z.number().int().positive(),
  lastSavedAt: z.number().nonnegative(),
});

/** v2 (chapter 1): ingredients, finished stock, lifetime counters and the automatic press. */
export const SaveV2Schema = SaveV1Schema.extend({
  schemaVersion: z.literal(2),
  ingredients: z.object({ petal: Level, aloe: Level, herb: Level }),
  stockUnits: Count,
  stockValue: DecimalString,
  totalGathered: Level,
  totalPressed: Level,
  autoPressOwned: z.boolean(),
  autoPressProgress: Count,
});

export type SaveV1 = z.infer<typeof SaveV1Schema>;
export type SaveData = z.infer<typeof SaveV2Schema>;

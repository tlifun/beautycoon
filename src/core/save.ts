import Decimal from 'break_eternity.js';
import { z } from 'zod';
import type { GameState } from './state';

export const SAVE_SCHEMA_VERSION = 1;

/** Decimal values are stored as strings so huge numbers survive JSON. */
const DecimalString = z
  .string()
  .regex(/^[\d.]*e?[\d.e+-]*$/i)
  .refine((s) => /\d/.test(s) && !new Decimal(s).isNan(), 'not a number')
  .refine((s) => new Decimal(s).gte(0), 'negative');
const Level = z.number().int().nonnegative();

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

export type SaveData = z.infer<typeof SaveV1Schema>;

export function toSave(state: GameState, now: number): SaveData {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    gold: state.gold.toString(),
    totalEarned: state.totalEarned.toString(),
    workers: state.workers,
    equipmentLevel: state.equipmentLevel,
    marketingLevel: state.marketingLevel,
    priceLevel: state.priceLevel,
    lastSavedAt: now,
  };
}

export function fromSave(save: SaveData): GameState {
  return {
    gold: new Decimal(save.gold),
    totalEarned: new Decimal(save.totalEarned),
    workers: save.workers,
    equipmentLevel: save.equipmentLevel,
    marketingLevel: save.marketingLevel,
    priceLevel: save.priceLevel,
    lastSavedAt: save.lastSavedAt,
  };
}

export type ParseResult = { ok: true; state: GameState } | { ok: false; reason: string };

/**
 * Validates raw saved JSON. Migrations from older schema versions chain here
 * (v1 → v2 → …) once a v2 exists; today only v1 is known.
 */
export function parseSave(raw: unknown): ParseResult {
  const parsed = SaveV1Schema.safeParse(raw);
  if (!parsed.success) return { ok: false, reason: parsed.error.message };
  return { ok: true, state: fromSave(parsed.data) };
}

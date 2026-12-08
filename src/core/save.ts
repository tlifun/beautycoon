import Decimal from 'break_eternity.js';
import { SaveV1Schema, SaveV2Schema, type SaveData, type SaveV1 } from './saveSchema';
import type { GameState } from './state';

export const SAVE_SCHEMA_VERSION = 2;

export function toSave(state: GameState, now: number): SaveData {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    gold: state.gold.toString(),
    totalEarned: state.totalEarned.toString(),
    workers: state.workers,
    equipmentLevel: state.equipmentLevel,
    marketingLevel: state.marketingLevel,
    priceLevel: state.priceLevel,
    ingredients: { ...state.ingredients },
    stockUnits: state.stockUnits,
    stockValue: state.stockValue.toString(),
    totalGathered: state.totalGathered,
    totalPressed: state.totalPressed,
    autoPressOwned: state.autoPressOwned,
    autoPressProgress: state.autoPressProgress,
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
    ingredients: { ...save.ingredients },
    stockUnits: save.stockUnits,
    stockValue: new Decimal(save.stockValue),
    totalGathered: save.totalGathered,
    totalPressed: save.totalPressed,
    autoPressOwned: save.autoPressOwned,
    autoPressProgress: save.autoPressProgress,
    lastSavedAt: save.lastSavedAt,
  };
}

/** v1 → v2: keeps money and upgrades; the new chapter starts with an empty bag and stockroom. */
export function migrateV1(save: SaveV1): SaveData {
  return {
    ...save,
    schemaVersion: 2,
    ingredients: { petal: 0, aloe: 0, herb: 0 },
    stockUnits: 0,
    stockValue: '0',
    totalGathered: 0,
    totalPressed: 0,
    autoPressOwned: false,
    autoPressProgress: 0,
  };
}

export type ParseResult = { ok: true; state: GameState } | { ok: false; reason: string };

/** Validates raw saved JSON, upgrading older versions in order (v1 → v2). */
export function parseSave(raw: unknown): ParseResult {
  const v2 = SaveV2Schema.safeParse(raw);
  if (v2.success) return { ok: true, state: fromSave(v2.data) };
  const v1 = SaveV1Schema.safeParse(raw);
  if (v1.success) return { ok: true, state: fromSave(migrateV1(v1.data)) };
  return { ok: false, reason: v2.error.message };
}

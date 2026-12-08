import Decimal from 'break_eternity.js';
import { describe, expect, it } from 'vitest';
import { SAVE_SCHEMA_VERSION, parseSave, toSave } from './save';
import type { SaveV1 } from './saveSchema';
import { createInitialState } from './state';
import { testBalance } from './testBalance';

const balance = testBalance();

describe('save round trip', () => {
  it('restores the same state, including huge numbers', () => {
    const state = { ...createInitialState(balance, 0), gold: new Decimal('1e400'), workers: 3 };
    const raw: unknown = JSON.parse(JSON.stringify(toSave(state, 1234)));
    const result = parseSave(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.gold.eq('1e400')).toBe(true);
    expect(result.state.workers).toBe(3);
    expect(result.state.lastSavedAt).toBe(1234);
  });
  it('writes the current schema version', () => {
    expect(toSave(createInitialState(balance, 0), 0).schemaVersion).toBe(SAVE_SCHEMA_VERSION);
  });
});

describe('chapter 1 fields', () => {
  it('round-trips the bag, stock, counters and the automatic press', () => {
    const state = {
      ...createInitialState(balance, 0),
      ingredients: { petal: 4, aloe: 2, herb: 1 },
      stockUnits: 2.5,
      stockValue: new Decimal(37.5),
      totalGathered: 12,
      totalPressed: 3,
      autoPressOwned: true,
      autoPressProgress: 1.5,
    };
    const result = parseSave(JSON.parse(JSON.stringify(toSave(state, 9))));
    expect(
      result.ok && { ...result.state, stockValue: result.state.stockValue.toNumber() },
    ).toMatchObject({
      ingredients: state.ingredients,
      stockUnits: 2.5,
      stockValue: 37.5,
      totalGathered: 12,
      totalPressed: 3,
      autoPressOwned: true,
      autoPressProgress: 1.5,
    });
  });
  it('upgrades a v1 save, keeping money and upgrades and starting the chapter empty', () => {
    const v1: SaveV1 = {
      schemaVersion: 1,
      gold: '777',
      totalEarned: '900',
      workers: 2,
      equipmentLevel: 4,
      marketingLevel: 1,
      priceLevel: 5,
      lastSavedAt: 55,
    };
    const result = parseSave(v1);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.state.gold.toNumber()).toBe(777);
    expect(result.state.equipmentLevel).toBe(4);
    expect(result.state.ingredients).toEqual({ petal: 0, aloe: 0, herb: 0 });
    expect(result.state.stockUnits).toBe(0);
    expect(result.state.autoPressOwned).toBe(false);
  });
});

describe('parseSave rejects bad data', () => {
  it.each([
    ['null', null],
    ['wrong version', { ...toSave(createInitialState(balance, 0), 0), schemaVersion: 99 }],
    ['garbage gold', { ...toSave(createInitialState(balance, 0), 0), gold: 'lots' }],
    ['negative gold', { ...toSave(createInitialState(balance, 0), 0), gold: '-5' }],
    ['negative workers', { ...toSave(createInitialState(balance, 0), 0), workers: -1 }],
    ['negative stock', { ...toSave(createInitialState(balance, 0), 0), stockUnits: -1 }],
    ['broken bag', { ...toSave(createInitialState(balance, 0), 0), ingredients: { petal: 1 } }],
  ])('%s', (_name, raw) => {
    expect(parseSave(raw).ok).toBe(false);
  });
});

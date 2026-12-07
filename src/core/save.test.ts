import Decimal from 'break_eternity.js';
import { describe, expect, it } from 'vitest';
import { SAVE_SCHEMA_VERSION, parseSave, toSave } from './save';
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

describe('parseSave rejects bad data', () => {
  it.each([
    ['null', null],
    ['wrong version', { ...toSave(createInitialState(balance, 0), 0), schemaVersion: 99 }],
    ['garbage gold', { ...toSave(createInitialState(balance, 0), 0), gold: 'lots' }],
    ['negative gold', { ...toSave(createInitialState(balance, 0), 0), gold: '-5' }],
    ['negative workers', { ...toSave(createInitialState(balance, 0), 0), workers: -1 }],
  ])('%s', (_name, raw) => {
    expect(parseSave(raw).ok).toBe(false);
  });
});

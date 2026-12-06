import Decimal from 'break_eternity.js';
import { describe, expect, it } from 'vitest';
import { addEarnings, clampToBalance, createInitialState } from './state';
import { testBalance } from './testBalance';

const balance = testBalance();

describe('createInitialState', () => {
  it('starts with the balance table values', () => {
    const s = createInitialState(balance, 42);
    expect(s.gold.toNumber()).toBe(balance.startGold);
    expect(s.workers).toBe(balance.workers.start);
    expect(s.priceLevel).toBe(balance.price.startLevel);
    expect(s.lastSavedAt).toBe(42);
  });
});

describe('addEarnings', () => {
  it('adds to gold and lifetime total', () => {
    const s = addEarnings(createInitialState(balance, 0), new Decimal(10));
    expect(s.gold.toNumber()).toBe(balance.startGold + 10);
    expect(s.totalEarned.toNumber()).toBe(10);
  });
  it('ignores zero, negative and NaN amounts', () => {
    const s = createInitialState(balance, 0);
    expect(addEarnings(s, new Decimal(0))).toBe(s);
    expect(addEarnings(s, new Decimal(-5))).toBe(s);
    expect(addEarnings(s, new Decimal(Number.NaN))).toBe(s);
  });
});

describe('clampToBalance', () => {
  it('pulls impossible values back into range', () => {
    const s = { ...createInitialState(balance, 0), workers: 99, priceLevel: 50 };
    const c = clampToBalance(balance, s);
    expect(c.workers).toBe(balance.workers.max);
    expect(c.priceLevel).toBe(balance.price.maxLevel);
    expect(clampToBalance(balance, { ...s, priceLevel: 0 }).priceLevel).toBe(
      balance.price.minLevel,
    );
  });
});

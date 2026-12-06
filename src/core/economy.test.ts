import Decimal from 'break_eternity.js';
import { describe, expect, it } from 'vitest';
import {
  incomePerSecond,
  soldFraction,
  stageProgress,
  tap,
  tick,
  unitPrice,
  unitsPerSecond,
} from './economy';
import { createInitialState } from './state';
import { testBalance } from './testBalance';

const balance = testBalance();
const fresh = () => createInitialState(balance, 0);

describe('unitPrice', () => {
  it('is the base price at the lowest level and rises per level', () => {
    expect(unitPrice(balance, 1)).toBe(2);
    expect(unitPrice(balance, 5)).toBe(4);
  });
});

describe('soldFraction', () => {
  it('sells everything at level 1 and less at higher levels', () => {
    expect(soldFraction(balance, 1, 0)).toBe(1);
    expect(soldFraction(balance, 10, 0)).toBeCloseTo(0.19);
  });
  it('never drops below the minimum demand', () => {
    const b = testBalance();
    b.price.demandDropPerLevel = 0.5;
    expect(soldFraction(b, 10, 0)).toBe(b.price.minDemand);
  });
  it('is raised by marketing but capped at 1', () => {
    expect(soldFraction(balance, 5, 3)).toBeGreaterThan(soldFraction(balance, 5, 0));
    expect(soldFraction(balance, 1, 50)).toBe(1);
  });
  it('makes a middle price level more profitable than either extreme', () => {
    const revenue = (lvl: number) => unitPrice(balance, lvl) * soldFraction(balance, lvl, 0);
    expect(revenue(6)).toBeGreaterThan(revenue(1));
    expect(revenue(6)).toBeGreaterThan(revenue(10));
  });
});

describe('production and income', () => {
  it('scales with workers and equipment', () => {
    const s = fresh();
    expect(unitsPerSecond(balance, s)).toBe(0.5);
    expect(unitsPerSecond(balance, { ...s, workers: 2, equipmentLevel: 10 })).toBeCloseTo(2);
  });
  it('is zero with no workers', () => {
    expect(incomePerSecond(balance, { ...fresh(), workers: 0 }).toNumber()).toBe(0);
  });
});

describe('tick', () => {
  it('adds income × seconds to gold and lifetime earnings', () => {
    const s = fresh();
    const next = tick(balance, s, 10);
    const expected = incomePerSecond(balance, s).mul(10);
    expect(next.gold.sub(s.gold).toNumber()).toBeCloseTo(expected.toNumber());
    expect(next.totalEarned.toNumber()).toBeCloseTo(expected.toNumber());
  });
  it('ignores zero, negative and NaN time', () => {
    const s = fresh();
    expect(tick(balance, s, 0)).toBe(s);
    expect(tick(balance, s, -5)).toBe(s);
    expect(tick(balance, s, Number.NaN)).toBe(s);
  });
  it('handles astronomically large balances', () => {
    const s = { ...fresh(), gold: new Decimal('1e500') };
    expect(tick(balance, s, 1).gold.gte('1e500')).toBe(true);
  });
});

describe('tap and stage progress', () => {
  it('earns gold on tap', () => {
    expect(tap(balance, fresh()).gold.gt(fresh().gold)).toBe(true);
  });
  it('reports progress clamped to 1', () => {
    expect(stageProgress(balance, fresh())).toBe(0);
    const rich = { ...fresh(), totalEarned: new Decimal(balance.stageGoal.totalEarned * 3) };
    expect(stageProgress(balance, rich)).toBe(1);
  });
});

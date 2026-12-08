import Decimal from 'break_eternity.js';
import { describe, expect, it } from 'vitest';
import {
  averageUnitValue,
  incomePerSecond,
  priceFactor,
  sell,
  sellRate,
  soldFraction,
  stageProgress,
  tick,
} from './economy';
import { createInitialState } from './state';
import { testBalance } from './testBalance';
import { withStock } from './testState';

const balance = testBalance();
const fresh = () => createInitialState(balance, 0);

describe('priceFactor', () => {
  it('is ×1 at the lowest level and rises per level', () => {
    expect(priceFactor(balance, 1)).toBe(1);
    expect(priceFactor(balance, 5)).toBe(2);
  });
});

describe('soldFraction', () => {
  it('sells to everyone at level 1 and fewer at higher levels', () => {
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
    const revenue = (lvl: number) => priceFactor(balance, lvl) * soldFraction(balance, lvl, 0);
    expect(revenue(6)).toBeGreaterThan(revenue(1));
    expect(revenue(6)).toBeGreaterThan(revenue(10));
  });
});

describe('sellRate and income', () => {
  it('scales with workers and equipment', () => {
    const s = { ...fresh(), priceLevel: 1 };
    expect(sellRate(balance, s)).toBe(0.5);
    expect(sellRate(balance, { ...s, workers: 2, equipmentLevel: 10 })).toBeCloseTo(2);
  });
  it('earns nothing with an empty stockroom or no workers', () => {
    expect(incomePerSecond(balance, fresh()).toNumber()).toBe(0);
    expect(incomePerSecond(balance, { ...withStock(fresh(), 10), workers: 0 }).toNumber()).toBe(0);
  });
  it('averages the value of mixed-quality stock', () => {
    expect(averageUnitValue(withStock(fresh(), 4, 15)).toNumber()).toBe(15);
    expect(averageUnitValue(fresh()).toNumber()).toBe(0);
  });
});

describe('sell', () => {
  it('turns stock into gold at rate × value × price factor', () => {
    const s = withStock(fresh(), 100, 10);
    const r = sell(balance, s, 10);
    const units = sellRate(balance, s) * 10;
    expect(r.unitsSold).toBeCloseTo(units);
    expect(r.gold.toNumber()).toBeCloseTo(units * 10 * priceFactor(balance, s.priceLevel));
    expect(r.state.stockUnits).toBeCloseTo(100 - units);
    expect(r.state.totalEarned.toNumber()).toBeCloseTo(r.gold.toNumber());
  });
  it('never sells more than is in stock and empties the value with it', () => {
    const r = sell(balance, withStock(fresh(), 2, 10), 3600);
    expect(r.unitsSold).toBe(2);
    expect(r.state.stockUnits).toBe(0);
    expect(r.state.stockValue.toNumber()).toBe(0);
  });
  it('applies an efficiency factor (used offline)', () => {
    const s = withStock(fresh(), 1000);
    expect(sell(balance, s, 10, 0.5).unitsSold).toBeCloseTo(sell(balance, s, 10).unitsSold / 2);
  });
  it('ignores zero, negative and NaN time and an empty stockroom', () => {
    const s = withStock(fresh(), 10);
    expect(tick(balance, s, 0)).toBe(s);
    expect(tick(balance, s, -5)).toBe(s);
    expect(tick(balance, s, Number.NaN)).toBe(s);
    expect(tick(balance, fresh(), 10)).toEqual(fresh());
  });
  it('handles astronomically large balances', () => {
    const s = { ...withStock(fresh(), 10), gold: new Decimal('1e500') };
    expect(tick(balance, s, 1).gold.gte('1e500')).toBe(true);
  });
});

describe('stageProgress', () => {
  it('reports progress clamped to 1', () => {
    expect(stageProgress(balance, fresh())).toBe(0);
    const rich = { ...fresh(), totalEarned: new Decimal(balance.stageGoal.totalEarned * 3) };
    expect(stageProgress(balance, rich)).toBe(1);
  });
});

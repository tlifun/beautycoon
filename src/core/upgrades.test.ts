import Decimal from 'break_eternity.js';
import { describe, expect, it } from 'vitest';
import { createInitialState } from './state';
import { testBalance } from './testBalance';
import {
  UpgradeKind,
  buyUpgrade,
  changePriceLevel,
  hireCost,
  hireWorker,
  upgradeCost,
} from './upgrades';

const balance = testBalance();
const withGold = (gold: number) => ({ ...createInitialState(balance, 0), gold: new Decimal(gold) });

describe('upgrades', () => {
  it('costs grow geometrically per level', () => {
    const s = withGold(0);
    const first = upgradeCost(balance, s, UpgradeKind.Equipment);
    const second = upgradeCost(balance, { ...s, equipmentLevel: 1 }, UpgradeKind.Equipment);
    expect(first.toNumber()).toBe(15);
    expect(second.toNumber()).toBe(17);
  });
  it('buys when affordable and deducts gold', () => {
    const next = buyUpgrade(balance, withGold(100), UpgradeKind.Marketing);
    expect(next?.marketingLevel).toBe(1);
    expect(next?.gold.toNumber()).toBe(60);
  });
  it('refuses when gold is short', () => {
    expect(buyUpgrade(balance, withGold(1), UpgradeKind.Equipment)).toBeNull();
  });
  it('allows buying with exactly the cost', () => {
    expect(buyUpgrade(balance, withGold(15), UpgradeKind.Equipment)?.gold.toNumber()).toBe(0);
  });
});

describe('hiring', () => {
  it('charges a growing cost and stops at the room limit', () => {
    const s = withGold(1000);
    expect(hireCost(balance, s)?.toNumber()).toBe(40);
    const two = hireWorker(balance, s);
    expect(two?.workers).toBe(2);
    expect(two && hireCost(balance, two)?.toNumber()).toBe(120);
    const full = { ...s, workers: balance.workers.max };
    expect(hireCost(balance, full)).toBeNull();
    expect(hireWorker(balance, full)).toBeNull();
  });
  it('refuses when gold is short', () => {
    expect(hireWorker(balance, withGold(0))).toBeNull();
  });
});

describe('changePriceLevel', () => {
  it('moves within the 1..10 range and clamps at the edges', () => {
    const s = withGold(0);
    expect(changePriceLevel(balance, s, 1).priceLevel).toBe(s.priceLevel + 1);
    expect(changePriceLevel(balance, s, -100).priceLevel).toBe(1);
    expect(changePriceLevel(balance, s, 100).priceLevel).toBe(10);
  });
  it('returns the same object when nothing changes', () => {
    const top = { ...withGold(0), priceLevel: 10 };
    expect(changePriceLevel(balance, top, 1)).toBe(top);
  });
});

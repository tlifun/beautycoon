import { describe, expect, it } from 'vitest';
import {
  Grade,
  autoPressTick,
  findRecipe,
  gradeAt,
  gradeMultiplier,
  needlePosition,
  pressBatch,
} from './press';
import { createInitialState } from './state';
import { testBalance } from './testBalance';
import { withBag } from './testState';

const balance = testBalance();
const fresh = () => createInitialState(balance, 0);
const period = balance.press.needlePeriodSeconds;
const recipe = (id: string) => {
  const r = findRecipe(balance, id);
  if (!r) throw new Error(`missing recipe ${id}`);
  return r;
};

describe('needlePosition', () => {
  it('sweeps 0 → 1 → 0 once per period', () => {
    expect(needlePosition(balance, 0)).toBe(0);
    expect(needlePosition(balance, period / 4)).toBeCloseTo(0.5);
    expect(needlePosition(balance, period / 2)).toBeCloseTo(1);
    expect(needlePosition(balance, period)).toBeCloseTo(0);
  });
  it('stays inside 0..1 for negative time', () => {
    const p = needlePosition(balance, -period / 4);
    expect(p).toBeGreaterThanOrEqual(0);
    expect(p).toBeLessThanOrEqual(1);
  });
});

describe('gradeAt', () => {
  it('rewards the centre, accepts near it and misses the edges', () => {
    expect(gradeAt(balance, 0.5)).toBe(Grade.Perfect);
    expect(gradeAt(balance, 0.5 + balance.press.perfect.halfWidth - 0.001)).toBe(Grade.Perfect);
    expect(gradeAt(balance, 0.5 - balance.press.good.halfWidth + 0.001)).toBe(Grade.Good);
    expect(gradeAt(balance, 0)).toBe(Grade.Miss);
    expect(gradeAt(balance, Number.NaN)).toBe(Grade.Miss);
  });
  it('orders the multipliers perfect > good > miss', () => {
    expect(gradeMultiplier(balance, Grade.Perfect)).toBeGreaterThan(
      gradeMultiplier(balance, Grade.Good),
    );
    expect(gradeMultiplier(balance, Grade.Good)).toBeGreaterThan(
      gradeMultiplier(balance, Grade.Miss),
    );
  });
});

describe('pressBatch', () => {
  it('pays the inputs and stocks graded units', () => {
    const cream = recipe('rose_cream');
    const s = pressBatch(balance, withBag(fresh(), { petal: 4 }), cream, Grade.Perfect);
    const units = balance.press.unitsPerBatch;
    expect(s?.ingredients.petal).toBe(1);
    expect(s?.stockUnits).toBe(units);
    expect(s?.stockValue.toNumber()).toBe(
      cream.unitValue * units * balance.press.perfect.multiplier,
    );
    expect(s?.totalPressed).toBe(1);
  });
  it('refuses without enough ingredients', () => {
    expect(pressBatch(balance, fresh(), recipe('aloe_gel'), Grade.Good)).toBeNull();
  });
});

describe('autoPressTick', () => {
  const interval = balance.autoPress.intervalSeconds;
  const owned = (bag: Parameters<typeof withBag>[1]) => ({
    ...withBag(fresh(), bag),
    autoPressOwned: true,
  });

  it('does nothing until the press is owned', () => {
    const s = withBag(fresh(), { petal: 9 });
    expect(autoPressTick(balance, s, interval * 3)).toBe(s);
  });
  it('presses one batch per interval while ingredients last, best value first', () => {
    const s = autoPressTick(balance, owned({ petal: 3, aloe: 2, herb: 1 }), interval * 5);
    expect(s.totalPressed).toBe(2);
    expect(s.ingredients).toEqual({ petal: 0, aloe: 0, herb: 0 });
  });
  it('carries partial progress and restarts the wait when the bag is empty', () => {
    const partial = autoPressTick(balance, owned({ petal: 3 }), interval / 2);
    expect(partial.totalPressed).toBe(0);
    expect(partial.autoPressProgress).toBeCloseTo(interval / 2);
    const idle = autoPressTick(balance, owned({}), interval * 10);
    expect(idle.autoPressProgress).toBe(0);
    const refilled = withBag(idle, { petal: 3 });
    expect(autoPressTick(balance, refilled, interval - 0.5).totalPressed).toBe(0);
    expect(autoPressTick(balance, refilled, interval).totalPressed).toBe(1);
  });
});

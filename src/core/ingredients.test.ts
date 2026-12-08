import { describe, expect, it } from 'vitest';
import { canAfford, consume, gather, pickSproutKind, recipeInputs } from './ingredients';
import { createInitialState } from './state';
import { testBalance } from './testBalance';
import { withBag } from './testState';

const balance = testBalance();
const fresh = () => createInitialState(balance, 0);
const cream = { id: 'test', inputs: { petal: 3 }, unitValue: 10 };
const gel = { id: 'test2', inputs: { aloe: 2, herb: 1 }, unitValue: 10 };

describe('gather', () => {
  it('adds one ingredient and counts it toward the lifetime total', () => {
    const s = gather(balance, fresh(), 'aloe');
    expect(s?.ingredients.aloe).toBe(1);
    expect(s?.totalGathered).toBe(1);
  });
  it('refuses when the bag is full', () => {
    expect(gather(balance, withBag(fresh(), { herb: balance.gather.carryCap }), 'herb')).toBeNull();
  });
  it('tops up to the cap when a tap would overflow it', () => {
    const b = testBalance();
    b.gather.perTap = 5;
    const s = gather(b, withBag(fresh(), { petal: b.gather.carryCap - 2 }), 'petal');
    expect(s?.ingredients.petal).toBe(b.gather.carryCap);
    expect(s?.totalGathered).toBe(2);
  });
});

describe('recipes', () => {
  it('lists only the ingredients a recipe uses', () => {
    expect(recipeInputs(gel)).toEqual([
      ['aloe', 2],
      ['herb', 1],
    ]);
  });
  it('checks and pays the inputs exactly', () => {
    const bag = { petal: 3, aloe: 1, herb: 5 };
    expect(canAfford(bag, cream)).toBe(true);
    expect(canAfford(bag, gel)).toBe(false);
    expect(consume(bag, cream)).toEqual({ petal: 0, aloe: 1, herb: 5 });
    expect(consume(bag, gel)).toBeNull();
    expect(bag.petal).toBe(3);
  });
});

describe('pickSproutKind', () => {
  it('follows the weights across the roll range', () => {
    const b = testBalance();
    b.gather.weights = { petal: 1, aloe: 1, herb: 2 };
    expect(pickSproutKind(b, 0)).toBe('petal');
    expect(pickSproutKind(b, 0.3)).toBe('aloe');
    expect(pickSproutKind(b, 0.6)).toBe('herb');
    expect(pickSproutKind(b, 1)).toBe('herb');
  });
  it('never picks a zero-weight kind and survives bad rolls', () => {
    const b = testBalance();
    b.gather.weights = { petal: 0, aloe: 1, herb: 0 };
    expect(pickSproutKind(b, 0)).toBe('aloe');
    expect(pickSproutKind(b, -3)).toBe('aloe');
    expect(pickSproutKind(b, Number.NaN)).toBe('aloe');
  });
});

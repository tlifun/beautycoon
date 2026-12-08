import { describe, expect, it } from 'vitest';
import { sell } from './economy';
import { applyOffline, offlineSeconds, shouldReportOffline } from './offline';
import { createInitialState } from './state';
import { testBalance } from './testBalance';
import { withStock } from './testState';

const balance = testBalance();
const HOUR = 3600 * 1000;
const state = withStock(createInitialState(balance, 1_000_000), 100_000);

describe('applyOffline', () => {
  it('sells stock for the time away at offline efficiency', () => {
    const { state: next, result } = applyOffline(balance, state, state.lastSavedAt + HOUR);
    expect(result.seconds).toBe(3600);
    const expected = sell(balance, state, 3600, balance.offline.efficiency);
    expect(result.gold.eq(expected.gold)).toBe(true);
    expect(next.stockUnits).toBeCloseTo(state.stockUnits - result.unitsSold);
  });
  it('stops earning once the stock is sold out', () => {
    const small = withStock(state, 3);
    const { result } = applyOffline(balance, small, small.lastSavedAt + 8 * HOUR);
    expect(result.unitsSold).toBe(3);
  });
  it('does not gather or press while away', () => {
    const { state: next } = applyOffline(balance, state, state.lastSavedAt + HOUR);
    expect(next.ingredients).toEqual(state.ingredients);
    expect(next.totalPressed).toBe(state.totalPressed);
  });
});

describe('offlineSeconds', () => {
  it('caps long absences at the maximum hours', () => {
    expect(offlineSeconds(balance, state, state.lastSavedAt + 100 * HOUR)).toBe(
      balance.offline.maxHours * 3600,
    );
  });
  it('gives nothing when the clock went backwards or is not finite', () => {
    expect(offlineSeconds(balance, state, state.lastSavedAt - HOUR)).toBe(0);
    expect(offlineSeconds(balance, state, Number.NaN)).toBe(0);
  });
});

describe('shouldReportOffline', () => {
  it('skips short absences and empty stockrooms, reports long ones', () => {
    const at = (s: typeof state, ms: number) => applyOffline(balance, s, s.lastSavedAt + ms).result;
    expect(shouldReportOffline(balance, at(state, 5000))).toBe(false);
    expect(shouldReportOffline(balance, at(state, HOUR))).toBe(true);
    expect(shouldReportOffline(balance, at(withStock(state, 0), HOUR))).toBe(false);
  });
});

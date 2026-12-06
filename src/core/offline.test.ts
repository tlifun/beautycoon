import { describe, expect, it } from 'vitest';
import { incomePerSecond } from './economy';
import { offlineEarnings, shouldReportOffline } from './offline';
import { createInitialState } from './state';
import { testBalance } from './testBalance';

const balance = testBalance();
const HOUR = 3600 * 1000;
const state = createInitialState(balance, 1_000_000);

describe('offlineEarnings', () => {
  it('pays income × time × efficiency', () => {
    const r = offlineEarnings(balance, state, state.lastSavedAt + HOUR);
    expect(r.seconds).toBe(3600);
    const expected = incomePerSecond(balance, state)
      .mul(3600 * balance.offline.efficiency)
      .floor();
    expect(r.gold.eq(expected)).toBe(true);
  });
  it('caps long absences at the maximum hours', () => {
    const r = offlineEarnings(balance, state, state.lastSavedAt + 100 * HOUR);
    expect(r.seconds).toBe(balance.offline.maxHours * 3600);
  });
  it('gives nothing when the clock went backwards', () => {
    const r = offlineEarnings(balance, state, state.lastSavedAt - HOUR);
    expect(r.seconds).toBe(0);
    expect(r.gold.toNumber()).toBe(0);
  });
  it('gives nothing for a non-finite clock', () => {
    expect(offlineEarnings(balance, state, Number.NaN).seconds).toBe(0);
  });
});

describe('shouldReportOffline', () => {
  it('skips short absences and reports long ones', () => {
    expect(
      shouldReportOffline(balance, offlineEarnings(balance, state, state.lastSavedAt + 5000)),
    ).toBe(false);
    expect(
      shouldReportOffline(balance, offlineEarnings(balance, state, state.lastSavedAt + HOUR)),
    ).toBe(true);
  });
});

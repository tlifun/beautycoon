import type Decimal from 'break_eternity.js';
import type { Balance } from '../data/balanceSchema';
import { sell } from './economy';
import type { GameState } from './state';

export interface OfflineResult {
  /** Seconds that count toward the reward, after clamping. */
  seconds: number;
  gold: Decimal;
  unitsSold: number;
}

/** Away time that counts, clamped: the device clock is untrusted, so backwards time gives zero. */
export function offlineSeconds(balance: Balance, state: GameState, now: number): number {
  const elapsed = (now - state.lastSavedAt) / 1000;
  const cap = balance.offline.maxHours * 3600;
  return Number.isFinite(elapsed) ? Math.min(cap, Math.max(0, elapsed)) : 0;
}

/**
 * Sales while away. Only money accrues offline: staff keep selling what is in stock,
 * but nothing is gathered or pressed and no events happen.
 */
export function applyOffline(
  balance: Balance,
  state: GameState,
  now: number,
): { state: GameState; result: OfflineResult } {
  const seconds = offlineSeconds(balance, state, now);
  const sale = sell(balance, state, seconds, balance.offline.efficiency);
  return { state: sale.state, result: { seconds, gold: sale.gold, unitsSold: sale.unitsSold } };
}

/** Whether the away time is long enough to show the "welcome back" popup. */
export function shouldReportOffline(balance: Balance, result: OfflineResult): boolean {
  return result.seconds >= balance.offline.minSecondsToReport && result.gold.gt(0);
}

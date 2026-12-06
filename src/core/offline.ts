import type Decimal from 'break_eternity.js';
import type { Balance } from '../data/balanceSchema';
import { incomePerSecond } from './economy';
import type { GameState } from './state';

export interface OfflineResult {
  /** Seconds that count toward the reward, after clamping. */
  seconds: number;
  gold: Decimal;
}

/**
 * Gold earned while away. Only money accrues offline (no events, no meter loss).
 * The device clock is untrusted: backwards time gives zero and long gaps are capped.
 */
export function offlineEarnings(balance: Balance, state: GameState, now: number): OfflineResult {
  const elapsed = (now - state.lastSavedAt) / 1000;
  const cap = balance.offline.maxHours * 3600;
  const seconds = Number.isFinite(elapsed) ? Math.min(cap, Math.max(0, elapsed)) : 0;
  const gold = incomePerSecond(balance, state)
    .mul(seconds * balance.offline.efficiency)
    .floor();
  return { seconds, gold };
}

/** Whether the away time is long enough to show the "welcome back" popup. */
export function shouldReportOffline(balance: Balance, result: OfflineResult): boolean {
  return result.seconds >= balance.offline.minSecondsToReport && result.gold.gt(0);
}

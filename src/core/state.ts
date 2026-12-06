import Decimal from 'break_eternity.js';
import type { Balance } from '../data/balanceSchema';

/** Live game state. Money values use Decimal; everything else is a small integer. */
export interface GameState {
  gold: Decimal;
  totalEarned: Decimal;
  workers: number;
  equipmentLevel: number;
  marketingLevel: number;
  priceLevel: number;
  /** Epoch milliseconds of the last save, used for offline earnings. */
  lastSavedAt: number;
}

export function createInitialState(balance: Balance, now: number): GameState {
  return {
    gold: new Decimal(balance.startGold),
    totalEarned: new Decimal(0),
    workers: balance.workers.start,
    equipmentLevel: 0,
    marketingLevel: 0,
    priceLevel: balance.price.startLevel,
    lastSavedAt: now,
  };
}

/** Adds earned gold to both the wallet and the lifetime total. */
export function addEarnings(state: GameState, amount: Decimal): GameState {
  if (amount.lte(0)) return state;
  return { ...state, gold: state.gold.add(amount), totalEarned: state.totalEarned.add(amount) };
}

import Decimal from 'break_eternity.js';
import type { Balance } from '../data/balanceSchema';
import { emptyInventory, type Inventory } from './ingredients';

/** Live game state. Money values use Decimal; everything else is a small number. */
export interface GameState {
  gold: Decimal;
  totalEarned: Decimal;
  workers: number;
  equipmentLevel: number;
  marketingLevel: number;
  priceLevel: number;
  /** Raw ingredients carried by the CEO. */
  ingredients: Inventory;
  /** Finished units waiting to be sold. */
  stockUnits: number;
  /** Summed price-level-1 value of the units in stock (quality already applied). */
  stockValue: Decimal;
  /** Lifetime counters, used by the chapter goals. */
  totalGathered: number;
  totalPressed: number;
  autoPressOwned: boolean;
  /** Seconds accumulated toward the next automatic press. */
  autoPressProgress: number;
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
    ingredients: emptyInventory(),
    stockUnits: 0,
    stockValue: new Decimal(0),
    totalGathered: 0,
    totalPressed: 0,
    autoPressOwned: false,
    autoPressProgress: 0,
    lastSavedAt: now,
  };
}

/** Adds earned gold to both the wallet and the lifetime total. */
export function addEarnings(state: GameState, amount: Decimal): GameState {
  if (!amount.gt(0)) return state;
  return { ...state, gold: state.gold.add(amount), totalEarned: state.totalEarned.add(amount) };
}

function clampInt(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.floor(value)));
}

/** Pulls loaded values back inside what the current balance table allows (e.g. after a balance change). */
export function clampToBalance(balance: Balance, state: GameState): GameState {
  const { minLevel, maxLevel } = balance.price;
  const cap = balance.gather.carryCap;
  return {
    ...state,
    workers: clampInt(state.workers, 0, balance.workers.max),
    priceLevel: clampInt(state.priceLevel, minLevel, maxLevel),
    ingredients: {
      petal: clampInt(state.ingredients.petal, 0, cap),
      aloe: clampInt(state.ingredients.aloe, 0, cap),
      herb: clampInt(state.ingredients.herb, 0, cap),
    },
    autoPressProgress: Math.min(
      Math.max(0, state.autoPressProgress),
      balance.autoPress.intervalSeconds,
    ),
  };
}

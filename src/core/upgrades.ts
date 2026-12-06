import Decimal from 'break_eternity.js';
import type { Balance } from '../data/balanceSchema';
import type { GameState } from './state';

export const UpgradeKind = { Equipment: 'equipment', Marketing: 'marketing' } as const;
export type UpgradeKind = (typeof UpgradeKind)[keyof typeof UpgradeKind];

function levelOf(state: GameState, kind: UpgradeKind): number {
  switch (kind) {
    case UpgradeKind.Equipment:
      return state.equipmentLevel;
    case UpgradeKind.Marketing:
      return state.marketingLevel;
  }
}

/** Cost of the next level: baseCost × growth^level. */
export function upgradeCost(balance: Balance, state: GameState, kind: UpgradeKind): Decimal {
  const { baseCost, costGrowth } = balance.upgrades[kind];
  return new Decimal(costGrowth).pow(levelOf(state, kind)).mul(baseCost).floor();
}

/** Returns the new state, or null when the player cannot afford it. */
export function buyUpgrade(
  balance: Balance,
  state: GameState,
  kind: UpgradeKind,
): GameState | null {
  const cost = upgradeCost(balance, state, kind);
  if (state.gold.lt(cost)) return null;
  const gold = state.gold.sub(cost);
  switch (kind) {
    case UpgradeKind.Equipment:
      return { ...state, gold, equipmentLevel: state.equipmentLevel + 1 };
    case UpgradeKind.Marketing:
      return { ...state, gold, marketingLevel: state.marketingLevel + 1 };
  }
}

/** Cost of hiring the next worker, or null when the room is full. */
export function hireCost(balance: Balance, state: GameState): Decimal | null {
  const { max, baseHireCost, hireCostGrowth, start } = balance.workers;
  if (state.workers >= max) return null;
  return new Decimal(hireCostGrowth)
    .pow(state.workers - start)
    .mul(baseHireCost)
    .floor();
}

export function hireWorker(balance: Balance, state: GameState): GameState | null {
  const cost = hireCost(balance, state);
  if (cost === null || state.gold.lt(cost)) return null;
  return { ...state, gold: state.gold.sub(cost), workers: state.workers + 1 };
}

/** Moves the price level by `delta`, clamped to the allowed range. */
export function changePriceLevel(balance: Balance, state: GameState, delta: number): GameState {
  const { minLevel, maxLevel } = balance.price;
  const priceLevel = Math.min(maxLevel, Math.max(minLevel, state.priceLevel + delta));
  return priceLevel === state.priceLevel ? state : { ...state, priceLevel };
}

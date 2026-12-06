import Decimal from 'break_eternity.js';
import type { Balance } from '../data/balanceSchema';
import { addEarnings, type GameState } from './state';

/** Sale price of one unit at the given price level (level 1 = base price). */
export function unitPrice(balance: Balance, priceLevel: number): number {
  const { baseUnitPrice } = balance.product;
  return (
    baseUnitPrice * (1 + (priceLevel - balance.price.minLevel) * balance.price.priceStepPerLevel)
  );
}

/** Share of produced units that actually sell (0..1). Higher price lowers it, marketing raises it. */
export function soldFraction(balance: Balance, priceLevel: number, marketingLevel: number): number {
  const { minLevel, demandDropPerLevel, minDemand } = balance.price;
  const base = Math.max(minDemand, 1 - (priceLevel - minLevel) * demandDropPerLevel);
  const boosted = base * (1 + marketingLevel * balance.upgrades.marketing.bonusPerLevel);
  return Math.min(1, boosted);
}

/** Units produced per second by all workers. */
export function unitsPerSecond(balance: Balance, state: GameState): number {
  const perWorker = balance.product.unitsPerWorkerPerSecond;
  const equipment = 1 + state.equipmentLevel * balance.upgrades.equipment.bonusPerLevel;
  return state.workers * perWorker * equipment;
}

/** Gold earned per sold-or-not produced unit, folding in demand. */
function goldPerUnit(balance: Balance, state: GameState): number {
  return (
    unitPrice(balance, state.priceLevel) *
    soldFraction(balance, state.priceLevel, state.marketingLevel)
  );
}

/** Gold earned per second while the player is online. */
export function incomePerSecond(balance: Balance, state: GameState): Decimal {
  return new Decimal(unitsPerSecond(balance, state) * goldPerUnit(balance, state));
}

/** Advances the simulation by `seconds` of online time. Negative or zero time does nothing. */
export function tick(balance: Balance, state: GameState, seconds: number): GameState {
  if (!(seconds > 0)) return state;
  return addEarnings(state, incomePerSecond(balance, state).mul(seconds));
}

/** Gold earned by one tap from the CEO. */
export function tapEarnings(balance: Balance, state: GameState): Decimal {
  return new Decimal(balance.product.unitsPerTap * goldPerUnit(balance, state));
}

export function tap(balance: Balance, state: GameState): GameState {
  return addEarnings(state, tapEarnings(balance, state));
}

/** Progress toward the next space (0..1), based on lifetime earnings. */
export function stageProgress(balance: Balance, state: GameState): number {
  return Math.min(1, state.totalEarned.div(balance.stageGoal.totalEarned).toNumber());
}

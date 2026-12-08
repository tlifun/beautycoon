import Decimal from 'break_eternity.js';
import type { Balance } from '../data/balanceSchema';
import { addEarnings, type GameState } from './state';

/** Price multiplier at the given price level (level 1 = ×1). */
export function priceFactor(balance: Balance, priceLevel: number): number {
  return 1 + (priceLevel - balance.price.minLevel) * balance.price.priceStepPerLevel;
}

/** Share of customers who buy (0..1). Higher price lowers it, marketing raises it. */
export function soldFraction(balance: Balance, priceLevel: number, marketingLevel: number): number {
  const { minLevel, demandDropPerLevel, minDemand } = balance.price;
  const base = Math.max(minDemand, 1 - (priceLevel - minLevel) * demandDropPerLevel);
  const boosted = base * (1 + marketingLevel * balance.upgrades.marketing.bonusPerLevel);
  return Math.min(1, boosted);
}

/** Units the staff can sell per second if stock never runs out. Equipment speeds up the counter. */
export function sellRate(balance: Balance, state: GameState): number {
  const perWorker = balance.product.unitsSoldPerWorkerPerSecond;
  const equipment = 1 + state.equipmentLevel * balance.upgrades.equipment.bonusPerLevel;
  return (
    state.workers *
    perWorker *
    equipment *
    soldFraction(balance, state.priceLevel, state.marketingLevel)
  );
}

/** Average price-level-1 value of one unit in stock (0 when empty). */
export function averageUnitValue(state: GameState): Decimal {
  return state.stockUnits > 0 ? state.stockValue.div(state.stockUnits) : new Decimal(0);
}

/** Gold per second right now; zero when the stockroom is empty. */
export function incomePerSecond(balance: Balance, state: GameState): Decimal {
  return averageUnitValue(state).mul(
    sellRate(balance, state) * priceFactor(balance, state.priceLevel),
  );
}

export interface SaleResult {
  state: GameState;
  gold: Decimal;
  unitsSold: number;
}

/**
 * Sells from stock for `seconds` at `efficiency` (1 online, less offline). Never sells more than is
 * in stock, so long gaps are a single closed-form step rather than a per-second simulation.
 */
export function sell(
  balance: Balance,
  state: GameState,
  seconds: number,
  efficiency = 1,
): SaleResult {
  const none = { state, gold: new Decimal(0), unitsSold: 0 };
  if (!(seconds > 0) || state.stockUnits <= 0) return none;
  const wanted = sellRate(balance, state) * seconds * efficiency;
  const unitsSold = Math.min(state.stockUnits, wanted);
  if (!(unitsSold > 0)) return none;
  const value = averageUnitValue(state).mul(unitsSold);
  const gold = value.mul(priceFactor(balance, state.priceLevel));
  const stockUnits = state.stockUnits - unitsSold;
  const sold: GameState = {
    ...state,
    stockUnits,
    stockValue: stockUnits > 0 ? Decimal.max(0, state.stockValue.sub(value)) : new Decimal(0),
  };
  return { state: addEarnings(sold, gold), gold, unitsSold };
}

/** Advances online selling by `seconds`. Negative or zero time does nothing. */
export function tick(balance: Balance, state: GameState, seconds: number): GameState {
  return sell(balance, state, seconds).state;
}

/** Progress toward the next space (0..1), based on lifetime earnings. */
export function stageProgress(balance: Balance, state: GameState): number {
  return Math.min(1, state.totalEarned.div(balance.stageGoal.totalEarned).toNumber());
}

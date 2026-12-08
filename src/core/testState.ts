import Decimal from 'break_eternity.js';
import type { Inventory } from './ingredients';
import type { GameState } from './state';

/** Test helper: the same state with `units` in stock worth `unitValue` each (at price level 1). */
export function withStock(state: GameState, units: number, unitValue = 10): GameState {
  return { ...state, stockUnits: units, stockValue: new Decimal(units * unitValue) };
}

/** Test helper: the same state carrying the given ingredients. */
export function withBag(state: GameState, bag: Partial<Inventory>): GameState {
  return { ...state, ingredients: { ...state.ingredients, ...bag } };
}

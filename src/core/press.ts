import Decimal from 'break_eternity.js';
import type { Balance, Recipe } from '../data/balanceSchema';
import { canAfford, consume } from './ingredients';
import type { GameState } from './state';

export const Grade = { Perfect: 'perfect', Good: 'good', Miss: 'miss' } as const;
export type Grade = (typeof Grade)[keyof typeof Grade];

/** Needle position on the press gauge (0..1), sweeping back and forth once per period. */
export function needlePosition(balance: Balance, elapsedSeconds: number): number {
  const period = balance.press.needlePeriodSeconds;
  const phase = (((elapsedSeconds / period) % 1) + 1) % 1;
  return phase < 0.5 ? phase * 2 : 2 - phase * 2;
}

/** Grade for stopping the needle at `position`; the centre (0.5) is the sweet spot. */
export function gradeAt(balance: Balance, position: number): Grade {
  const distance = Math.abs(position - 0.5);
  if (!Number.isFinite(distance)) return Grade.Miss;
  if (distance <= balance.press.perfect.halfWidth) return Grade.Perfect;
  if (distance <= balance.press.good.halfWidth) return Grade.Good;
  return Grade.Miss;
}

export function gradeMultiplier(balance: Balance, grade: Grade): number {
  switch (grade) {
    case Grade.Perfect:
      return balance.press.perfect.multiplier;
    case Grade.Good:
      return balance.press.good.multiplier;
    case Grade.Miss:
      return balance.press.missMultiplier;
  }
}

export function findRecipe(balance: Balance, id: string): Recipe | null {
  return balance.recipes.find((r) => r.id === id) ?? null;
}

/** Presses one batch: pays the ingredients and puts graded units into stock. Null if unaffordable. */
export function pressBatch(
  balance: Balance,
  state: GameState,
  recipe: Recipe,
  grade: Grade,
): GameState | null {
  const ingredients = consume(state.ingredients, recipe);
  if (ingredients === null) return null;
  const units = balance.press.unitsPerBatch;
  const value = new Decimal(recipe.unitValue * units * gradeMultiplier(balance, grade));
  return {
    ...state,
    ingredients,
    stockUnits: state.stockUnits + units,
    stockValue: state.stockValue.add(value),
    totalPressed: state.totalPressed + 1,
  };
}

/** The most valuable recipe the current ingredients can pay for. */
function bestAffordable(balance: Balance, state: GameState): Recipe | null {
  const options = balance.recipes.filter((r) => canAfford(state.ingredients, r));
  return options.reduce<Recipe | null>(
    (best, r) => (best && best.unitValue >= r.unitValue ? best : r),
    null,
  );
}

/**
 * Runs the automatic press for `seconds`: one normal-grade batch per interval while ingredients last.
 * Progress waits at a full interval when nothing can be pressed, so a refill presses right away.
 */
export function autoPressTick(balance: Balance, state: GameState, seconds: number): GameState {
  if (!state.autoPressOwned || !(seconds > 0)) return state;
  const interval = balance.autoPress.intervalSeconds;
  let next: GameState = { ...state, autoPressProgress: state.autoPressProgress + seconds };
  while (next.autoPressProgress >= interval) {
    const recipe = bestAffordable(balance, next);
    if (recipe === null) return { ...next, autoPressProgress: interval };
    const pressed = pressBatch(balance, next, recipe, Grade.Good);
    if (pressed === null) return { ...next, autoPressProgress: interval };
    next = { ...pressed, autoPressProgress: pressed.autoPressProgress - interval };
  }
  return next;
}

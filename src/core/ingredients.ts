import type { z } from 'zod';
import type { Balance, IngredientSchema, Recipe } from '../data/balanceSchema';
import type { GameState } from './state';

export type IngredientKind = z.infer<typeof IngredientSchema>;
export type Inventory = Record<IngredientKind, number>;

export const INGREDIENT_KINDS: readonly IngredientKind[] = ['petal', 'aloe', 'herb'];

export function emptyInventory(): Inventory {
  return { petal: 0, aloe: 0, herb: 0 };
}

/** Each (kind, amount) pair a recipe needs, skipping kinds it doesn't use. */
export function recipeInputs(recipe: Recipe): [IngredientKind, number][] {
  return INGREDIENT_KINDS.flatMap((kind) => {
    const amount = recipe.inputs[kind];
    return amount === undefined ? [] : [[kind, amount] as [IngredientKind, number]];
  });
}

/** Picks up one tapped ingredient, up to the carry cap. Returns null when the bag is full. */
export function gather(balance: Balance, state: GameState, kind: IngredientKind): GameState | null {
  const { perTap, carryCap } = balance.gather;
  const held = state.ingredients[kind];
  if (held >= carryCap) return null;
  const added = Math.min(perTap, carryCap - held);
  return {
    ...state,
    ingredients: { ...state.ingredients, [kind]: held + added },
    totalGathered: state.totalGathered + added,
  };
}

export function canAfford(inventory: Inventory, recipe: Recipe): boolean {
  return recipeInputs(recipe).every(([kind, amount]) => inventory[kind] >= amount);
}

/** Inventory after paying a recipe's inputs, or null if something is missing. */
export function consume(inventory: Inventory, recipe: Recipe): Inventory | null {
  if (!canAfford(inventory, recipe)) return null;
  const next = { ...inventory };
  recipeInputs(recipe).forEach(([kind, amount]) => {
    next[kind] -= amount;
  });
  return next;
}

/** Kind of a newly sprouting ingredient, from a uniform roll in [0, 1) and the balance weights. */
export function pickSproutKind(balance: Balance, roll: number): IngredientKind {
  const { weights } = balance.gather;
  const total = INGREDIENT_KINDS.reduce((sum, kind) => sum + weights[kind], 0);
  let left = Math.min(Math.max(roll, 0), 0.999_999) * total;
  for (const kind of INGREDIENT_KINDS) {
    left -= weights[kind];
    if (left < 0) return kind;
  }
  return INGREDIENT_KINDS.find((kind) => weights[kind] > 0) ?? 'petal';
}

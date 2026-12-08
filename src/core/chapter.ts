import Decimal from 'break_eternity.js';
import type { Balance } from '../data/balanceSchema';
import type { GameState } from './state';

/** Chapter 1 steps, in order. Done once the automatic press is bought. */
export const ChapterStep = {
  Gather: 'gather',
  Press: 'press',
  AutoPress: 'auto_press',
  Done: 'done',
} as const;
export type ChapterStep = (typeof ChapterStep)[keyof typeof ChapterStep];

export interface ChapterProgress {
  step: ChapterStep;
  /** 1-based index of the current step, for "2/3" style labels. */
  index: number;
  total: number;
  /** 0..1 progress within the current step. */
  fraction: number;
}

const TOTAL_STEPS = 3;

export function chapterProgress(balance: Balance, state: GameState): ChapterProgress {
  const goal = balance.chapter.gatherGoal;
  if (state.autoPressOwned)
    return { step: ChapterStep.Done, index: TOTAL_STEPS, total: TOTAL_STEPS, fraction: 1 };
  if (state.totalGathered < goal) {
    return {
      step: ChapterStep.Gather,
      index: 1,
      total: TOTAL_STEPS,
      fraction: state.totalGathered / goal,
    };
  }
  if (state.totalPressed < 1)
    return { step: ChapterStep.Press, index: 2, total: TOTAL_STEPS, fraction: 0 };
  const fraction = Math.min(1, state.gold.div(balance.autoPress.cost).toNumber());
  return { step: ChapterStep.AutoPress, index: 3, total: TOTAL_STEPS, fraction };
}

export function autoPressCost(balance: Balance): Decimal {
  return new Decimal(balance.autoPress.cost);
}

/** Whether the shop offers the press yet: only after gathering and a first hand press. */
export function autoPressUnlocked(balance: Balance, state: GameState): boolean {
  return chapterProgress(balance, state).step === ChapterStep.AutoPress;
}

/** Buys the automatic press (finishes chapter 1). Null when locked, owned or unaffordable. */
export function buyAutoPress(balance: Balance, state: GameState): GameState | null {
  const cost = autoPressCost(balance);
  if (!autoPressUnlocked(balance, state) || state.gold.lt(cost)) return null;
  return { ...state, gold: state.gold.sub(cost), autoPressOwned: true, autoPressProgress: 0 };
}

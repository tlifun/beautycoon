import Decimal from 'break_eternity.js';
import { describe, expect, it } from 'vitest';
import { ChapterStep, autoPressUnlocked, buyAutoPress, chapterProgress } from './chapter';
import { createInitialState } from './state';
import { testBalance } from './testBalance';

const balance = testBalance();
const fresh = () => createInitialState(balance, 0);
const goal = balance.chapter.gatherGoal;
const cost = balance.autoPress.cost;

describe('chapterProgress', () => {
  it('walks gather → press → auto press → done', () => {
    expect(chapterProgress(balance, fresh()).step).toBe(ChapterStep.Gather);
    const half = chapterProgress(balance, { ...fresh(), totalGathered: goal / 2 });
    expect(half.fraction).toBeCloseTo(0.5);
    const gathered = { ...fresh(), totalGathered: goal };
    expect(chapterProgress(balance, gathered).step).toBe(ChapterStep.Press);
    const pressed = { ...gathered, totalPressed: 1, gold: new Decimal(cost / 4) };
    const saving = chapterProgress(balance, pressed);
    expect(saving).toMatchObject({ step: ChapterStep.AutoPress, index: 3 });
    expect(saving.fraction).toBeCloseTo(0.25);
    expect(chapterProgress(balance, { ...pressed, autoPressOwned: true }).step).toBe(
      ChapterStep.Done,
    );
  });
  it('caps the saving bar at 100%', () => {
    const s = { ...fresh(), totalGathered: goal, totalPressed: 1, gold: new Decimal(cost * 9) };
    expect(chapterProgress(balance, s).fraction).toBe(1);
  });
});

describe('buyAutoPress', () => {
  const ready = () => ({ ...fresh(), totalGathered: goal, totalPressed: 1 });
  it('charges the cost once and turns the press on', () => {
    const s = buyAutoPress(balance, { ...ready(), gold: new Decimal(cost + 5) });
    expect(s?.autoPressOwned).toBe(true);
    expect(s?.gold.toNumber()).toBe(5);
    if (s) expect(buyAutoPress(balance, { ...s, gold: new Decimal(cost * 2) })).toBeNull();
  });
  it('refuses when the player cannot afford it', () => {
    expect(buyAutoPress(balance, { ...ready(), gold: new Decimal(cost - 1) })).toBeNull();
  });
  it('stays locked until the gather and first-press steps are done', () => {
    expect(buyAutoPress(balance, { ...fresh(), gold: new Decimal(cost * 2) })).toBeNull();
    expect(autoPressUnlocked(balance, fresh())).toBe(false);
    expect(autoPressUnlocked(balance, ready())).toBe(true);
  });
});

import Decimal from 'break_eternity.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { incomePerSecond } from '../core/economy';
import { createInitialState } from '../core/state';
import { testBalance } from '../core/testBalance';
import { withBag, withStock } from '../core/testState';
import { saveGame, type KeyValueStore } from '../services/save/localSave';
import { EventBus } from '../shared/EventBus';
import { GameEvent } from '../shared/keys';
import { GameController } from './GameController';

const HOUR = 3600 * 1000;
const balance = testBalance();

function memoryStore(): KeyValueStore {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

/** Plenty of stock so offline selling never runs dry within the tests' time spans. */
const STOCK = 100_000;

function setup(savedAt: number | null, now: number) {
  const store = memoryStore();
  if (savedAt !== null) {
    saveGame(store, withStock(createInitialState(balance, savedAt), STOCK), savedAt);
  }
  let time = now;
  const clock = () => time;
  const bus = new EventBus();
  const controller = new GameController({ balance, bus, store, clock });
  return { controller, bus, store, setTime: (t: number) => (time = t) };
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('GameController offline earnings', () => {
  it('credits offline gold at load, before the popup is acknowledged', () => {
    const { controller } = setup(0, HOUR);
    const reward = controller.offlineReward;
    expect(reward?.seconds).toBe(3600);
    expect(controller.current.gold.toNumber()).toBe(
      balance.startGold + (reward?.gold.toNumber() ?? 0),
    );
    controller.acknowledgeOffline();
    expect(controller.offlineReward).toBeNull();
  });

  it('starts fresh without a save and shows no popup', () => {
    const { controller } = setup(null, HOUR);
    expect(controller.offlineReward).toBeNull();
    expect(controller.current.gold.toNumber()).toBe(balance.startGold);
  });

  it('pays for time spent in the background on resume and announces it', () => {
    const { controller, bus, setTime } = setup(0, 0);
    const announced = vi.fn();
    bus.on(GameEvent.OfflineReady, announced);
    controller.start();
    controller.pause();
    setTime(2 * HOUR);
    controller.resume();
    expect(announced).toHaveBeenCalledOnce();
    expect(controller.offlineReward?.seconds).toBe(7200);
    controller.stop();
  });

  it('keeps an unacknowledged reward after a reload', () => {
    const first = setup(0, HOUR);
    const credited = first.controller.current.gold;
    first.controller.save();
    const reloaded = new GameController({
      balance,
      bus: new EventBus(),
      store: first.store,
      clock: () => HOUR + 1,
    });
    expect(reloaded.current.gold.gte(credited)).toBe(true);
  });
});

describe('GameController actions and ticking', () => {
  it('ticks income once per second while running', () => {
    const { controller } = setup(0, 0);
    controller.start();
    const before = controller.current.gold;
    vi.advanceTimersByTime(3000);
    const expected = incomePerSecond(balance, controller.current).mul(3);
    expect(controller.current.gold.sub(before).toNumber()).toBeCloseTo(expected.toNumber());
    controller.stop();
  });

  it('does not tick while paused', () => {
    const { controller } = setup(null, 0);
    controller.start();
    controller.pause();
    const before = controller.current.gold;
    vi.advanceTimersByTime(5000);
    expect(controller.current.gold.eq(before)).toBe(true);
    controller.stop();
  });

  it('gathers on request from the scene and ignores unaffordable purchases', () => {
    const { controller, bus } = setup(null, 0);
    const gathered = vi.fn();
    bus.on(GameEvent.Gathered, gathered);
    controller.start();
    bus.emit(GameEvent.GatherRequested, 'petal');
    expect(controller.current.ingredients.petal).toBe(1);
    expect(gathered).toHaveBeenCalledWith({ kind: 'petal', accepted: true });
    controller.hire();
    expect(controller.current.workers).toBe(2);
    const state = controller.current;
    controller.hire();
    expect(controller.current).toBe(state);
    controller.stop();
  });
});

describe('GameController chapter 1', () => {
  it('presses a batch by hand and reports the grade', () => {
    const { controller, bus } = setup(null, 0);
    const pressed = vi.fn();
    bus.on(GameEvent.Pressed, pressed);
    expect(controller.press('rose_cream', 0.5)).toBeNull();
    for (let i = 0; i < 3; i += 1) controller.gather('petal');
    expect(controller.press('rose_cream', 0.5)).toBe('perfect');
    expect(controller.current.stockUnits).toBe(balance.press.unitsPerBatch);
    expect(pressed).toHaveBeenCalledWith({ recipeId: 'rose_cream', grade: 'perfect', auto: false });
    expect(controller.press('no_such_recipe', 0.5)).toBeNull();
  });

  it('finishes the chapter when the automatic press is bought, then presses by itself', () => {
    const store = memoryStore();
    const rich = {
      ...createInitialState(balance, 0),
      gold: new Decimal(balance.autoPress.cost),
      totalGathered: balance.chapter.gatherGoal,
      totalPressed: 1,
    };
    saveGame(store, withBag(rich, { petal: 30 }), 0);
    const bus = new EventBus();
    const controller = new GameController({ balance, bus, store, clock: () => 0 });
    const completed = vi.fn();
    bus.on(GameEvent.ChapterCompleted, completed);
    controller.buyAutoPress();
    controller.buyAutoPress();
    expect(completed).toHaveBeenCalledOnce();
    expect(controller.current.autoPressOwned).toBe(true);
    controller.start();
    vi.advanceTimersByTime(balance.autoPress.intervalSeconds * 1000);
    expect(controller.current.totalPressed).toBe(2);
    controller.stop();
  });
});

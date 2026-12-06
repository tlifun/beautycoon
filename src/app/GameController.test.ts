import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { incomePerSecond } from '../core/economy';
import { createInitialState } from '../core/state';
import { testBalance } from '../core/testBalance';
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

function setup(savedAt: number | null, now: number) {
  const store = memoryStore();
  if (savedAt !== null) saveGame(store, createInitialState(balance, savedAt), savedAt);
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
    const { controller, bus, setTime } = setup(null, 0);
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
    const { controller } = setup(null, 0);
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

  it('handles tap requests from the scene and ignores unaffordable purchases', () => {
    const { controller, bus } = setup(null, 0);
    controller.start();
    const before = controller.current.gold;
    bus.emit(GameEvent.TapRequested, undefined);
    expect(controller.current.gold.gt(before)).toBe(true);
    controller.hire();
    expect(controller.current.workers).toBe(2);
    const state = controller.current;
    controller.hire();
    expect(controller.current).toBe(state);
    controller.stop();
  });
});

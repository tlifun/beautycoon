import type Decimal from 'break_eternity.js';
import { incomePerSecond, tap, tapEarnings, tick } from '../core/economy';
import { offlineEarnings, shouldReportOffline, type OfflineResult } from '../core/offline';
import { addEarnings, createInitialState, type GameState } from '../core/state';
import { buyUpgrade, changePriceLevel, hireWorker, type UpgradeKind } from '../core/upgrades';
import type { Balance } from '../data/balanceSchema';
import { loadGame, saveGame, type KeyValueStore } from '../services/save/localSave';
import type { EventBus } from '../shared/EventBus';
import { GameEvent } from '../shared/keys';

export interface ControllerDeps {
  balance: Balance;
  bus: EventBus;
  store: KeyValueStore;
  clock: () => number;
}

/**
 * Owns the single mutable game state for a session: runs the fixed tick,
 * applies player actions through core functions, autosaves and broadcasts changes.
 */
export class GameController {
  private state: GameState;
  private pendingOffline: OfflineResult | null = null;
  private timers: ReturnType<typeof setInterval>[] = [];
  private unsubscribe: (() => void) | null = null;

  constructor(private readonly deps: ControllerDeps) {
    const now = deps.clock();
    const loaded = loadGame(deps.store);
    this.state = loaded.kind === 'loaded' ? loaded.state : createInitialState(deps.balance, now);
    if (loaded.kind === 'loaded') {
      const offline = offlineEarnings(deps.balance, this.state, now);
      if (shouldReportOffline(deps.balance, offline)) this.pendingOffline = offline;
    }
  }

  get current(): GameState {
    return this.state;
  }

  get offlineReward(): OfflineResult | null {
    return this.pendingOffline;
  }

  incomePerSecond(): Decimal {
    return incomePerSecond(this.deps.balance, this.state);
  }

  start(): void {
    const { balance } = this.deps;
    this.timers.push(
      setInterval(() => {
        this.onTick();
      }, balance.tickSeconds * 1000),
      setInterval(() => {
        this.save();
      }, balance.autosaveSeconds * 1000),
    );
    this.unsubscribe = this.deps.bus.on(GameEvent.TapRequested, () => {
      this.tap();
    });
    this.publish();
  }

  stop(): void {
    this.timers.forEach(clearInterval);
    this.timers = [];
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.save();
  }

  save(): void {
    const now = this.deps.clock();
    this.state = { ...this.state, lastSavedAt: now };
    saveGame(this.deps.store, this.state, now);
  }

  claimOffline(multiplier: number): void {
    if (!this.pendingOffline) return;
    this.state = addEarnings(this.state, this.pendingOffline.gold.mul(multiplier));
    this.pendingOffline = null;
    this.publish();
    this.save();
  }

  tap(): void {
    const earned = tapEarnings(this.deps.balance, this.state);
    this.state = tap(this.deps.balance, this.state);
    this.deps.bus.emit(GameEvent.Tapped, earned);
    this.publish();
  }

  hire(): void {
    this.apply(hireWorker(this.deps.balance, this.state));
  }

  upgrade(kind: UpgradeKind): void {
    this.apply(buyUpgrade(this.deps.balance, this.state, kind));
  }

  changePrice(delta: number): void {
    this.apply(changePriceLevel(this.deps.balance, this.state, delta));
  }

  private apply(next: GameState | null): void {
    if (next === null || next === this.state) return;
    this.state = next;
    this.publish();
    this.save();
  }

  private onTick(): void {
    const { balance, bus } = this.deps;
    const earned = incomePerSecond(balance, this.state).mul(balance.tickSeconds);
    this.state = tick(balance, this.state, balance.tickSeconds);
    if (earned.gt(0)) bus.emit(GameEvent.Earned, earned);
    this.publish();
  }

  private publish(): void {
    this.deps.bus.emit(GameEvent.StateChanged, this.state);
  }
}

import type Decimal from 'break_eternity.js';
import type { GameState } from '../core/state';
import type { GameEvent } from './keys';

/** Payload type for each event. */
export interface EventMap {
  [GameEvent.StateChanged]: GameState;
  [GameEvent.Earned]: Decimal;
  [GameEvent.Tapped]: Decimal;
  [GameEvent.TapRequested]: undefined;
}

type Listener<K extends keyof EventMap> = (payload: EventMap[K]) => void;

/** Minimal typed pub/sub, the only channel between Phaser, Preact and the controller. */
export class EventBus {
  private readonly listeners = new Map<keyof EventMap, Set<(payload: never) => void>>();

  on<K extends keyof EventMap>(event: K, listener: Listener<K>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener);
    return () => set.delete(listener);
  }

  emit<K extends keyof EventMap>(event: K, payload: EventMap[K]): void {
    const set = this.listeners.get(event) as Set<Listener<K>> | undefined;
    set?.forEach((listener) => {
      listener(payload);
    });
  }
}

import type Decimal from 'break_eternity.js';
import mitt, { type Emitter } from 'mitt';
import type { OfflineResult } from '../core/offline';
import type { GameState } from '../core/state';
import type { GameEvent } from './keys';

/** Payload type for each event. */
export interface EventMap {
  [GameEvent.StateChanged]: GameState;
  [GameEvent.Earned]: Decimal;
  [GameEvent.Tapped]: Decimal;
  [GameEvent.TapRequested]: undefined;
  [GameEvent.OfflineReady]: OfflineResult;
}

/** Mapped copy of EventMap: type aliases get the implicit index signature mitt requires. */
type Events = { [K in keyof EventMap]: EventMap[K] };

/** Typed pub/sub (mitt), the only channel between Phaser, Preact and the controller. */
export class EventBus {
  private readonly emitter: Emitter<Events> = mitt<Events>();

  /** Subscribes and returns the matching unsubscribe function. */
  on<K extends keyof EventMap>(event: K, listener: (payload: EventMap[K]) => void): () => void {
    this.emitter.on(event, listener);
    return () => {
      this.emitter.off(event, listener);
    };
  }

  emit<K extends keyof EventMap>(event: K, payload: EventMap[K]): void {
    this.emitter.emit(event, payload);
  }
}

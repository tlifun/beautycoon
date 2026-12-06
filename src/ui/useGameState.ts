import { useEffect, useState } from 'preact/hooks';
import type { GameController } from '../app/GameController';
import type { GameState } from '../core/state';
import type { EventBus } from '../shared/EventBus';
import { GameEvent } from '../shared/keys';

/** Re-renders whenever the controller publishes a new state. */
export function useGameState(controller: GameController, bus: EventBus): GameState {
  const [state, setState] = useState(controller.current);
  useEffect(() => bus.on(GameEvent.StateChanged, setState), [bus]);
  return state;
}

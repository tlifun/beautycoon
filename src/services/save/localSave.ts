import { parseSave, toSave } from '../../core/save';
import type { GameState } from '../../core/state';
import { StorageKey } from '../../shared/keys';

/** The subset of Web Storage we use, so tests and Capacitor Preferences can stand in later. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export type LoadResult =
  { kind: 'loaded'; state: GameState } | { kind: 'empty' } | { kind: 'corrupt' };

/**
 * Reads the save. A corrupt save is copied to a backup key and never overwritten silently.
 * TODO(platform-dev): swap to Capacitor Preferences + Firestore sync in phase 3.
 */
export function loadGame(store: KeyValueStore): LoadResult {
  const text = store.getItem(StorageKey.Save);
  if (text === null) return { kind: 'empty' };
  try {
    const result = parseSave(JSON.parse(text));
    if (result.ok) return { kind: 'loaded', state: result.state };
    console.error('Save failed validation', result.reason);
  } catch (error) {
    console.error('Save is not valid JSON', error);
  }
  store.setItem(StorageKey.SaveBackup, text);
  return { kind: 'corrupt' };
}

export function saveGame(store: KeyValueStore, state: GameState, now: number): void {
  try {
    store.setItem(StorageKey.Save, JSON.stringify(toSave(state, now)));
  } catch (error) {
    console.error('Saving failed', error);
  }
}

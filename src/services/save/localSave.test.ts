import { describe, expect, it, vi } from 'vitest';
import { createInitialState } from '../../core/state';
import { testBalance } from '../../core/testBalance';
import { StorageKey } from '../../shared/keys';
import { loadGame, saveGame, type KeyValueStore } from './localSave';

function memoryStore(
  initial: Record<string, string> = {},
): KeyValueStore & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
  };
}

describe('localSave', () => {
  it('reports empty when nothing is stored', () => {
    expect(loadGame(memoryStore()).kind).toBe('empty');
  });
  it('round-trips a saved game', () => {
    const store = memoryStore();
    saveGame(store, { ...createInitialState(testBalance(), 0), workers: 2 }, 500);
    const result = loadGame(store);
    expect(result.kind).toBe('loaded');
    if (result.kind === 'loaded') expect(result.state.workers).toBe(2);
  });
  it('backs up a corrupt save instead of discarding it', () => {
    const store = memoryStore({ [StorageKey.Save]: '{not json' });
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(loadGame(store).kind).toBe('corrupt');
    expect(store.data[StorageKey.SaveBackup]).toBe('{not json');
    spy.mockRestore();
  });
  it('keeps the first backup and survives a failing backup write', () => {
    const store = memoryStore({ [StorageKey.Save]: 'bad2', [StorageKey.SaveBackup]: 'bad1' });
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(loadGame(store).kind).toBe('corrupt');
    expect(store.data[StorageKey.SaveBackup]).toBe('bad1');
    const throwing: KeyValueStore = {
      getItem: (key) => (key === StorageKey.Save ? 'bad' : null),
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(loadGame(throwing).kind).toBe('corrupt');
    spy.mockRestore();
  });
});

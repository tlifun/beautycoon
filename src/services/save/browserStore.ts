import type { KeyValueStore } from './localSave';

/** In-memory fallback for sandboxes where Web Storage is missing or throws. */
function memoryStore(): KeyValueStore {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

/** Returns localStorage when it works, otherwise a memory store (progress then lasts one visit). */
export function browserStore(): KeyValueStore {
  try {
    const store = window.localStorage;
    const probe = '__beautycoon_probe__';
    store.setItem(probe, probe);
    store.removeItem(probe);
    return store;
  } catch (error) {
    console.warn('localStorage unavailable, progress will not persist', error);
    return memoryStore();
  }
}

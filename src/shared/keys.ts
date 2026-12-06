/** Every string key used across modules lives here, once. */
export const SceneKey = { Office: 'office' } as const;

export const StorageKey = {
  Save: 'beautycoon.save',
  SaveBackup: 'beautycoon.save.backup',
} as const;

export const GameEvent = {
  StateChanged: 'state-changed',
  Earned: 'earned',
  Tapped: 'tapped',
  TapRequested: 'tap-requested',
  OfflineReady: 'offline-ready',
} as const;
export type GameEvent = (typeof GameEvent)[keyof typeof GameEvent];

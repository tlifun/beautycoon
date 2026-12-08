/** Every string key used across modules lives here, once. */
export const SceneKey = { Office: 'office' } as const;

export const StorageKey = {
  Save: 'beautycoon.save',
  SaveBackup: 'beautycoon.save.backup',
} as const;

export const GameEvent = {
  StateChanged: 'state-changed',
  Earned: 'earned',
  OfflineReady: 'offline-ready',
  /** Phaser → controller: the player tapped an ingredient sprout. */
  GatherRequested: 'gather-requested',
  /** Controller → views: the result of a gather tap (accepted=false when the bag was full). */
  Gathered: 'gathered',
  Pressed: 'pressed',
  ChapterCompleted: 'chapter-completed',
  /** Phaser → UI: the player tapped the press machine. */
  PressOpenRequested: 'press-open-requested',
} as const;
export type GameEvent = (typeof GameEvent)[keyof typeof GameEvent];

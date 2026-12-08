import type { TileRect } from './draw';

/** What a room is for; decides its floor colours and whether it can be used yet. */
export const RoomKind = { Workshop: 'workshop', Factory: 'factory', Store: 'store' } as const;
export type RoomKind = (typeof RoomKind)[keyof typeof RoomKind];

export interface RoomSpec {
  kind: RoomKind;
  rect: TileRect;
  /** Door plate number shown on the wall. */
  number: number;
  unlocked: boolean;
}

/** Whole map in tiles, including the street around the building. */
export const MAP = { cols: 16, rows: 16 } as const;

/** Building footprint (the warm corridor floor everything sits on). */
export const BUILDING: TileRect = { col: 1, row: 1, cols: 12, rows: 12 };

/** Stage 1 opens the workshop only; factory and store are teasers for the next spaces. */
export const ROOMS: readonly RoomSpec[] = [
  {
    kind: RoomKind.Workshop,
    rect: { col: 1.5, row: 1.5, cols: 5, rows: 5 },
    number: 101,
    unlocked: true,
  },
  {
    kind: RoomKind.Factory,
    rect: { col: 7.5, row: 1.5, cols: 5, rows: 5 },
    number: 102,
    unlocked: false,
  },
  {
    kind: RoomKind.Store,
    rect: { col: 1.5, row: 7.5, cols: 5, rows: 5 },
    number: 103,
    unlocked: false,
  },
];

/** Lobby rug with the product display in the middle. */
export const LOBBY_RUG: TileRect = { col: 8, row: 8, cols: 4, rows: 4 };

/**
 * Lab-table slots inside the workshop, in map tiles (worker sits on the far side of the table).
 * Stage 1 allows up to 3 staff, so 3 slots.
 */
export const DESK_SLOTS: readonly { col: number; row: number }[] = [
  { col: 3, row: 3 },
  { col: 5, row: 3 },
  { col: 3, row: 5 },
];

/** Decorations inside the workshop, in map tiles. */
export const WORKSHOP_PROPS = {
  plant: { col: 2, row: 6 },
  shelf: { col: 4.7, row: 1.6 },
  /** The hand press (drawn as the mixing vat). Tapping it opens the press menu. */
  mixer: { col: 5, row: 5 },
} as const;

/** Floor spots inside the workshop (and its doorway) where ingredient sprouts can pop up. */
export const SPROUT_SPOTS: readonly { col: number; row: number }[] = [
  { col: 2.2, row: 2.3 },
  { col: 6, row: 2.4 },
  { col: 2.2, row: 4 },
  { col: 4, row: 4.1 },
  { col: 6, row: 4 },
  { col: 4.1, row: 6.1 },
  { col: 6.1, row: 6.2 },
  { col: 7.1, row: 5 },
];

/** Trees on the grass in front of the building (never behind a wall, so no depth clashes). */
export const TREES: readonly { col: number; row: number }[] = [
  { col: 15, row: 2 },
  { col: 15, row: 6.5 },
  { col: 15, row: 11 },
];

/** Room with the given kind; throws if the layout above is broken. */
export function roomOf(kind: RoomKind): RoomSpec {
  const room = ROOMS.find((r) => r.kind === kind);
  if (!room) throw new Error(`Missing room ${kind}`);
  return room;
}

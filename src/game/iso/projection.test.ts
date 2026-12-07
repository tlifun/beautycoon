import { describe, expect, it } from 'vitest';
import { TILE_H, TILE_W, isoToScreen, tileRectBounds } from './projection';

const origin = { x: 100, y: 50 };

describe('isoToScreen', () => {
  it('places tile (0,0) at the origin', () => {
    expect(isoToScreen(origin, 0, 0)).toEqual(origin);
  });

  it('moves right-down along columns and left-down along rows', () => {
    expect(isoToScreen(origin, 1, 0)).toEqual({ x: 100 + TILE_W / 2, y: 50 + TILE_H / 2 });
    expect(isoToScreen(origin, 0, 1)).toEqual({ x: 100 - TILE_W / 2, y: 50 + TILE_H / 2 });
  });

  it('lifts points by z pixels', () => {
    expect(isoToScreen(origin, 2, 2, 10).y).toBe(50 + 2 * TILE_H - 10);
  });
});

describe('tileRectBounds', () => {
  it('covers the whole diamond of a tile rectangle', () => {
    expect(tileRectBounds(origin, 4, 2)).toEqual({
      left: 100 - TILE_W,
      top: 50,
      width: 3 * TILE_W,
      height: 3 * TILE_H,
    });
  });
});

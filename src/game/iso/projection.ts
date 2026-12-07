/** Width and height of one floor tile on screen (classic 2:1 isometric diamond). */
export const TILE_W = 64;
export const TILE_H = 32;

export interface ScreenPoint {
  x: number;
  y: number;
}

/**
 * Converts a tile position (col, row) and a height in pixels to a screen point.
 * `origin` is where tile (0, 0) sits on screen. Fractions are allowed.
 */
export function isoToScreen(origin: ScreenPoint, col: number, row: number, z = 0): ScreenPoint {
  return {
    x: origin.x + ((col - row) * TILE_W) / 2,
    y: origin.y + ((col + row) * TILE_H) / 2 - z,
  };
}

/** Screen-space bounding box of a rectangle of tiles, for camera bounds and culling. */
export function tileRectBounds(
  origin: ScreenPoint,
  cols: number,
  rows: number,
): { left: number; top: number; width: number; height: number } {
  const left = isoToScreen(origin, 0, rows).x;
  const right = isoToScreen(origin, cols, 0).x;
  const top = origin.y;
  const bottom = isoToScreen(origin, cols, rows).y;
  return { left, top, width: right - left, height: bottom - top };
}

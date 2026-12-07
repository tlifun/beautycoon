import * as Phaser from 'phaser';
import { isoToScreen, type ScreenPoint } from './projection';

type G = Phaser.GameObjects.Graphics;

/** Fills a closed polygon given in plain screen points. */
function fillPoly(g: G, points: readonly ScreenPoint[]): void {
  g.fillPoints(
    points.map((p) => new Phaser.Math.Vector2(p.x, p.y)),
    true,
  );
}

/** Colours of the three faces of an isometric box the camera can see. */
export interface BoxColors {
  top: number;
  /** Face at the far row edge, facing down-left. */
  left: number;
  /** Face at the far column edge, facing down-right. */
  right: number;
}

/** Height in pixels, face colours and optional lift off the floor. */
export interface BoxStyle {
  height: number;
  colors: BoxColors;
  z?: number;
}

/** A rectangle of tiles: top-left tile plus size, all in tile units (fractions allowed). */
export interface TileRect {
  col: number;
  row: number;
  cols: number;
  rows: number;
}

/** Fill colour plus optional lift (`z`, pixels) and transparency. A bare number is just the colour. */
export type TileFill = number | { color: number; z?: number; alpha?: number };

/** Fills the diamond footprint of a tile rectangle. */
export function fillTiles(g: G, o: ScreenPoint, r: TileRect, fill: TileFill): void {
  const { color, z = 0, alpha = 1 } = typeof fill === 'number' ? { color: fill } : fill;
  const c1 = r.col + r.cols;
  const r1 = r.row + r.rows;
  g.fillStyle(color, alpha);
  fillPoly(g, [
    isoToScreen(o, r.col, r.row, z),
    isoToScreen(o, c1, r.row, z),
    isoToScreen(o, c1, r1, z),
    isoToScreen(o, r.col, r1, z),
  ]);
}

/** Draws a solid box standing on a tile rectangle: two visible sides, then the top. */
export function fillBox(g: G, o: ScreenPoint, r: TileRect, box: BoxStyle): void {
  const { height, colors, z = 0 } = box;
  const p = (col: number, row: number, h: number): ScreenPoint => isoToScreen(o, col, row, z + h);
  const c1 = r.col + r.cols;
  const r1 = r.row + r.rows;
  g.fillStyle(colors.left);
  fillPoly(g, [p(r.col, r1, 0), p(c1, r1, 0), p(c1, r1, height), p(r.col, r1, height)]);
  g.fillStyle(colors.right);
  fillPoly(g, [p(c1, r.row, 0), p(c1, r1, 0), p(c1, r1, height), p(c1, r.row, height)]);
  fillTiles(g, o, r, { color: colors.top, z: z + height });
}

/** Two-colour checkerboard floor, one square per whole tile. */
export function fillChecker(
  g: G,
  o: ScreenPoint,
  r: TileRect,
  colors: readonly [number, number],
): void {
  for (let c = 0; c < r.cols; c += 1) {
    for (let w = 0; w < r.rows; w += 1) {
      const color = (c + w) % 2 === 0 ? colors[0] : colors[1];
      fillTiles(g, o, { col: r.col + c, row: r.row + w, cols: 1, rows: 1 }, color);
    }
  }
}

/** A flat panel (window, poster) on a back wall that runs along the column axis at a fixed row. */
export function fillPanelOnRowWall(
  g: G,
  o: ScreenPoint,
  at: { row: number; col: number; width: number; z: number; height: number },
  color: number,
): void {
  const p = (col: number, h: number): ScreenPoint => isoToScreen(o, col, at.row, at.z + h);
  g.fillStyle(color);
  fillPoly(g, [
    p(at.col, 0),
    p(at.col + at.width, 0),
    p(at.col + at.width, at.height),
    p(at.col, at.height),
  ]);
}

/** A flat panel on a back wall that runs along the row axis at a fixed column. */
export function fillPanelOnColWall(
  g: G,
  o: ScreenPoint,
  at: { col: number; row: number; width: number; z: number; height: number },
  color: number,
): void {
  const p = (row: number, h: number): ScreenPoint => isoToScreen(o, at.col, row, at.z + h);
  g.fillStyle(color);
  fillPoly(g, [
    p(at.row, 0),
    p(at.row + at.width, 0),
    p(at.row + at.width, at.height),
    p(at.row, at.height),
  ]);
}

import type * as Phaser from 'phaser';
import {
  fillBox,
  fillChecker,
  fillPanelOnColWall,
  fillPanelOnRowWall,
  fillTiles,
  type BoxColors,
} from '../iso/draw';
import type { RoomSpec } from '../iso/layout';
import { isoToScreen, type ScreenPoint } from '../iso/projection';
import { Palette } from '../palette';
import { GROUND_DEPTH } from './IsoGround';

/** Builds a room's finished name tag via i18n, injected so the scene stays locale-agnostic. */
export type RoomLabels = (room: RoomSpec) => string;

const WALL_HEIGHT = 64;
const WALL_THICKNESS = 0.15;
const LOW_WALL = 10;
export const LABEL_DEPTH = 5000;
/** Floating income numbers stay above every map object and label. */
export const FLOATING_DEPTH = LABEL_DEPTH + 1;

function wallColors(unlocked: boolean, inner: number): BoxColors {
  const cap = unlocked ? Palette.wallCap : Palette.lockedWallCap;
  const face = unlocked ? inner : Palette.lockedWall;
  return { top: cap, left: face, right: face };
}

function drawBackWalls(g: Phaser.GameObjects.Graphics, o: ScreenPoint, room: RoomSpec): void {
  const { col, row, cols, rows } = room.rect;
  const t = WALL_THICKNESS;
  const left = { col: col - t, row: row - t, cols: t, rows: rows + t };
  const back = { col: col - t, row: row - t, cols: cols + t, rows: t };
  fillBox(g, o, left, {
    height: WALL_HEIGHT,
    colors: wallColors(room.unlocked, Palette.wallInnerLeft),
  });
  fillBox(g, o, back, {
    height: WALL_HEIGHT,
    colors: wallColors(room.unlocked, Palette.wallInnerRight),
  });
  if (!room.unlocked) return;
  fillPanelOnRowWall(g, o, { row, col: col + 1, width: 1.6, z: 18, height: 34 }, Palette.frame);
  fillPanelOnRowWall(g, o, { row, col: col + 1.1, width: 1.4, z: 22, height: 26 }, Palette.window);
  fillPanelOnColWall(g, o, { col, row: row + 1.6, width: 0.9, z: 20, height: 28 }, Palette.blush);
  fillPanelOnColWall(g, o, { col, row: row + 1.7, width: 0.7, z: 24, height: 20 }, Palette.frame);
}

/** Knee-high front walls with a doorway, so the inside stays visible like a doll house. */
function drawFrontWalls(g: Phaser.GameObjects.Graphics, o: ScreenPoint, room: RoomSpec): void {
  const { col, row, cols, rows } = room.rect;
  const colors = wallColors(room.unlocked, Palette.wallInnerLeft);
  const door = 1.2;
  const doorAt = col + (cols - door) / 2;
  fillBox(
    g,
    o,
    { col, row: row + rows, cols: doorAt - col, rows: WALL_THICKNESS },
    { height: LOW_WALL, colors },
  );
  const afterDoor = doorAt + door;
  fillBox(
    g,
    o,
    { col: afterDoor, row: row + rows, cols: col + cols - afterDoor, rows: WALL_THICKNESS },
    { height: LOW_WALL, colors },
  );
  fillBox(
    g,
    o,
    { col: col + cols, row, cols: WALL_THICKNESS, rows: rows + WALL_THICKNESS },
    { height: LOW_WALL, colors },
  );
}

function drawLock(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  g.lineStyle(5, Palette.lock).strokeCircle(x, y - 12, 9);
  g.fillStyle(Palette.lock).fillRoundedRect(x - 14, y - 8, 28, 22, 6);
  g.fillStyle(Palette.frame).fillCircle(x, y + 1, 3);
}

function addLabel(scene: Phaser.Scene, at: ScreenPoint, text: string, locked: boolean): void {
  scene.add
    .text(at.x, at.y, text, {
      fontFamily: 'Pretendard, "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: Palette.textLight,
      backgroundColor: locked ? Palette.labelLocked : Palette.labelOpen,
      padding: { x: 8, y: 4 },
      resolution: 3,
    })
    .setOrigin(0.5)
    .setDepth(LABEL_DEPTH);
}

/** Draws one room: floor, back walls with window and poster, low front walls and its name tag. */
export function drawRoom(
  scene: Phaser.Scene,
  o: ScreenPoint,
  room: RoomSpec,
  labels: RoomLabels,
): void {
  const floor = scene.add.graphics().setDepth(GROUND_DEPTH + 1);
  fillChecker(floor, o, room.rect, room.unlocked ? Palette.workshopFloor : Palette.lockedFloor);
  drawBackWalls(floor, o, room);
  const front = scene.add.graphics().setDepth(GROUND_DEPTH + 2);
  drawFrontWalls(front, o, room);

  const { col, row, cols, rows } = room.rect;
  const center = isoToScreen(o, col + cols / 2, row + rows / 2);
  const name = labels(room);
  if (room.unlocked) {
    const tag = isoToScreen(o, col + cols, row + rows, LOW_WALL + 14);
    addLabel(scene, { x: tag.x - 40, y: tag.y }, name, false);
    return;
  }
  const veil = scene.add.graphics().setDepth(GROUND_DEPTH + 3);
  fillTiles(veil, o, room.rect, { color: Palette.shadow, alpha: 0.08 });
  drawLock(veil, center.x, center.y - 4);
  addLabel(scene, { x: center.x, y: center.y + 28 }, name, true);
}

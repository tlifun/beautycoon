import type * as Phaser from 'phaser';
import { fillBox, fillChecker, fillTiles } from '../iso/draw';
import { BUILDING, LOBBY_RUG, MAP } from '../iso/layout';
import { isoToScreen, type ScreenPoint } from '../iso/projection';
import { Palette } from '../palette';

/** Depth for flat ground layers; everything standing on the floor sorts above by screen y. */
export const GROUND_DEPTH = -1000;
const SLAB_HEIGHT = 10;

function drawStreet(g: Phaser.GameObjects.Graphics, o: ScreenPoint): void {
  const along = { col: 0, cols: MAP.cols };
  fillTiles(g, o, { ...along, row: 13.4, rows: 0.8 }, Palette.sidewalkEdge);
  fillTiles(g, o, { ...along, row: 13.5, rows: 0.6 }, Palette.sidewalk);
  fillTiles(g, o, { ...along, row: 14.2, rows: MAP.rows - 14.2 }, Palette.road);
  for (let c = 0.5; c < MAP.cols; c += 2) {
    fillTiles(g, o, { col: c, row: 15, cols: 1, rows: 0.15 }, Palette.roadLine);
  }
  const across = { row: 0, rows: 13.4 };
  fillTiles(g, o, { ...across, col: 13.4, cols: 0.8 }, Palette.sidewalkEdge);
  fillTiles(g, o, { ...across, col: 13.5, cols: 0.6 }, Palette.sidewalk);
}

function drawGrassSpots(g: Phaser.GameObjects.Graphics, o: ScreenPoint): void {
  for (let i = 0; i < 12; i += 1) {
    const p = isoToScreen(o, (i * 5.3) % 13, i % 2 === 0 ? 0.3 : 12.8 - (i % 3) * 0.2);
    g.fillStyle(Palette.grassDark).fillEllipse(p.x, p.y, 14, 6);
  }
}

/** Grass, street, the building's floor slab and the lobby rug. Static, drawn once. */
export function drawGround(scene: Phaser.Scene, o: ScreenPoint): void {
  const g = scene.add.graphics().setDepth(GROUND_DEPTH);
  drawGrassSpots(g, o);
  drawStreet(g, o);
  fillBox(g, o, BUILDING, {
    height: SLAB_HEIGHT,
    colors: {
      top: Palette.corridor[0],
      left: Palette.slabFront,
      right: Palette.slabSide,
    },
  });
  const lifted = { x: o.x, y: o.y - SLAB_HEIGHT };
  fillChecker(g, lifted, BUILDING, Palette.corridor);
  const rugEdge = { ...LOBBY_RUG, col: LOBBY_RUG.col - 0.15, row: LOBBY_RUG.row - 0.15 };
  fillTiles(
    g,
    lifted,
    { ...rugEdge, cols: LOBBY_RUG.cols + 0.3, rows: LOBBY_RUG.rows + 0.3 },
    Palette.rugEdge,
  );
  fillTiles(g, lifted, LOBBY_RUG, Palette.rug);
}

/** Floor height of the building, so objects inside can stand on the slab. */
export function floorOrigin(o: ScreenPoint): ScreenPoint {
  return { x: o.x, y: o.y - SLAB_HEIGHT };
}

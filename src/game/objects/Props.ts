import type * as Phaser from 'phaser';
import { fillBox } from '../iso/draw';
import { isoToScreen, type ScreenPoint } from '../iso/projection';
import { BottleColors, Palette } from '../palette';

type G = Phaser.GameObjects.Graphics;
const LOCAL: ScreenPoint = { x: 0, y: 0 };

/** Adds a graphics object at a tile, sorted by screen y so nearer things cover farther ones. */
function placed(scene: Phaser.Scene, o: ScreenPoint, col: number, row: number): G {
  const p = isoToScreen(o, col, row);
  return scene.add.graphics({ x: p.x, y: p.y }).setDepth(p.y);
}

function shadow(g: G, w: number): void {
  g.fillStyle(Palette.shadow, 0.12).fillEllipse(0, 0, w, w / 2);
}

export function addTree(scene: Phaser.Scene, o: ScreenPoint, col: number, row: number): void {
  const g = placed(scene, o, col, row);
  shadow(g, 40);
  g.fillStyle(Palette.trunk).fillRoundedRect(-4, -22, 8, 22, 3);
  g.fillStyle(Palette.leafDark).fillCircle(0, -40, 22);
  g.fillStyle(Palette.leaf).fillCircle(-6, -46, 15).fillCircle(8, -38, 12);
}

export function addPlant(scene: Phaser.Scene, o: ScreenPoint, col: number, row: number): void {
  const g = placed(scene, o, col, row);
  shadow(g, 24);
  g.fillStyle(Palette.leaf).fillEllipse(-7, -30, 11, 26).fillEllipse(7, -32, 11, 28);
  g.fillStyle(Palette.leafDark).fillEllipse(0, -36, 10, 26);
  g.fillStyle(Palette.pot).fillRoundedRect(-10, -16, 20, 16, 5);
}

/** Wall shelf of finished bottles, standing against the back wall. */
export function addShelf(scene: Phaser.Scene, o: ScreenPoint, col: number, row: number): void {
  const g = placed(scene, o, col, row);
  fillBox(
    g,
    LOCAL,
    { col: 0, row: 0, cols: 1.4, rows: 0.4 },
    { height: 44, colors: Palette.shelf },
  );
  for (let i = 0; i < 4; i += 1) {
    const p = isoToScreen(LOCAL, 0.25 + i * 0.3, 0.2, 44);
    g.fillStyle(BottleColors[i % BottleColors.length] ?? Palette.frame).fillRoundedRect(
      p.x - 4,
      p.y - 14,
      8,
      14,
      3,
    );
    g.fillStyle(Palette.blush).fillRect(p.x - 2, p.y - 18, 4, 4);
  }
}

/** Big mixing vat with a pink batch inside. */
export function addMixer(scene: Phaser.Scene, o: ScreenPoint, col: number, row: number): G {
  const g = placed(scene, o, col, row);
  fillBox(
    g,
    LOCAL,
    { col: -0.4, row: -0.4, cols: 0.8, rows: 0.8 },
    { height: 30, colors: Palette.vat },
  );
  const top = isoToScreen(LOCAL, 0, 0, 30);
  g.fillStyle(Palette.blush).fillEllipse(top.x, top.y, 30, 14);
  g.fillStyle(Palette.frame, 0.6).fillEllipse(top.x - 5, top.y - 2, 10, 4);
  return g;
}

/** Lobby centrepiece: a podium with a giant toner bottle that slowly sparkles. */
export function addDisplay(scene: Phaser.Scene, o: ScreenPoint, col: number, row: number): void {
  const g = placed(scene, o, col, row);
  fillBox(
    g,
    LOCAL,
    { col: -0.5, row: -0.5, cols: 1, rows: 1 },
    { height: 14, colors: Palette.podium },
  );
  const top = isoToScreen(LOCAL, 0, 0, 14);
  g.fillStyle(Palette.window).fillRoundedRect(top.x - 11, top.y - 40, 22, 40, 9);
  g.fillStyle(Palette.frame, 0.7).fillRoundedRect(top.x - 7, top.y - 35, 4, 26, 2);
  g.fillStyle(Palette.blush).fillRoundedRect(top.x - 6, top.y - 51, 12, 12, 4);
  g.fillStyle(Palette.frame).fillRoundedRect(top.x - 8, top.y - 24, 16, 9, 3);
  const sparkle = scene.add
    .star(g.x + top.x + 13, g.y + top.y - 44, 4, 3, 8, 0xffffff)
    .setDepth(g.depth + 1);
  scene.tweens.add({
    targets: sparkle,
    scale: 0.3,
    alpha: 0.4,
    angle: 90,
    duration: 900,
    yoyo: true,
    repeat: -1,
  });
}

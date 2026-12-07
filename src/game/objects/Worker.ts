import type * as Phaser from 'phaser';
import { HairColors, Palette, ShirtColors } from '../palette';

function pick<T>(list: readonly T[], index: number, fallback: T): T {
  return list.at(index % list.length) ?? fallback;
}

/** Draws a chibi employee facing the camera, feet at (0, 0). Placeholder until purchased sprites. */
export function drawPerson(g: Phaser.GameObjects.Graphics, variant: number): void {
  const hair = pick(HairColors, variant, Palette.eye);
  const shirt = pick(ShirtColors, variant, Palette.window);
  g.fillStyle(Palette.frame).fillRoundedRect(-17, -30, 34, 30, 12);
  g.fillStyle(shirt).fillRoundedRect(-7, -30, 14, 22, 5);
  g.fillStyle(hair).fillCircle(0, -52, 22);
  g.fillStyle(Palette.skin).fillCircle(0, -48, 19);
  g.fillStyle(hair).fillEllipse(-6, -64, 30, 13).fillEllipse(10, -62, 20, 12);
  g.fillStyle(Palette.eye).fillCircle(-7, -47, 2.6).fillCircle(7, -47, 2.6);
  g.fillStyle(0xffffff).fillCircle(-6, -48, 0.9).fillCircle(8, -48, 0.9);
  g.fillStyle(Palette.blush, 0.8).fillEllipse(-12, -41, 7, 4).fillEllipse(12, -41, 7, 4);
  g.lineStyle(1.5, Palette.eye)
    .beginPath()
    .arc(0, -41, 3, 0.2, Math.PI - 0.2)
    .strokePath();
}

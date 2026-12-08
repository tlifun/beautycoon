import type * as Phaser from 'phaser';
import type { IngredientKind } from '../../core/ingredients';
import { SproutColors } from '../palette';

type G = Phaser.GameObjects.Graphics;

function drawPetal(g: G): void {
  const c = SproutColors.petal;
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    g.fillStyle(c.main).fillCircle(Math.cos(a) * 6, -14 + Math.sin(a) * 6, 5);
  }
  g.fillStyle(c.centre).fillCircle(0, -14, 3.5);
}

function drawAloe(g: G): void {
  const c = SproutColors.aloe;
  g.fillStyle(c.dark).fillTriangle(-10, -2, -4, -2, -12, -22);
  g.fillStyle(c.dark).fillTriangle(10, -2, 4, -2, 12, -22);
  g.fillStyle(c.main).fillTriangle(-4, -2, 4, -2, 0, -28);
  g.fillStyle(c.centre, 0.7).fillTriangle(-1, -6, 1, -6, 0, -22);
}

function drawHerb(g: G): void {
  const c = SproutColors.herb;
  g.fillStyle(c.dark).fillRect(-1, -18, 2, 16);
  g.fillStyle(c.main).fillEllipse(-6, -12, 10, 6).fillEllipse(6, -15, 10, 6);
  g.fillStyle(c.main).fillEllipse(-5, -20, 9, 5).fillEllipse(5, -23, 8, 5);
  g.fillStyle(c.centre).fillCircle(0, -26, 3);
}

/** Draws one tappable ingredient sprout (placeholder art) with its base shadow at (0, 0). */
export function drawSprout(scene: Phaser.Scene, kind: IngredientKind, x: number, y: number): G {
  const g = scene.add.graphics({ x, y }).setDepth(y);
  g.fillStyle(0x000000, 0.12).fillEllipse(0, 0, 22, 9);
  g.fillStyle(0xffffff, 0.55).fillCircle(0, -14, 15);
  switch (kind) {
    case 'petal':
      drawPetal(g);
      break;
    case 'aloe':
      drawAloe(g);
      break;
    case 'herb':
      drawHerb(g);
      break;
  }
  return g;
}

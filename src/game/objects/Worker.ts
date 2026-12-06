import * as Phaser from 'phaser';
import { BottleColors, HairColors, Palette, ShirtColors } from '../palette';

function pick<T>(list: readonly T[], index: number, fallback: T): T {
  return list.at(index % list.length) ?? fallback;
}

function drawDesk(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(Palette.desk).fillRoundedRect(-52, 18, 104, 44, 8);
  g.fillStyle(Palette.deskTop).fillRoundedRect(-58, 10, 116, 14, 6);
}

function drawPerson(g: Phaser.GameObjects.Graphics, variant: number): void {
  const hair = pick(HairColors, variant, Palette.eye);
  const shirt = pick(ShirtColors, variant, Palette.window);
  g.fillStyle(shirt).fillRoundedRect(-22, -14, 44, 34, 14);
  g.fillStyle(hair).fillCircle(0, -42, 30);
  g.fillStyle(Palette.skin).fillCircle(0, -36, 26);
  g.fillStyle(hair).fillEllipse(-8, -58, 40, 18).fillEllipse(14, -56, 26, 16);
  g.fillStyle(Palette.eye).fillCircle(-9, -34, 3.5).fillCircle(9, -34, 3.5);
  g.fillStyle(0xffffff).fillCircle(-8, -35.5, 1.2).fillCircle(10, -35.5, 1.2);
  g.fillStyle(Palette.blush, 0.8).fillEllipse(-16, -26, 9, 5).fillEllipse(16, -26, 9, 5);
  g.lineStyle(2, Palette.eye)
    .beginPath()
    .arc(0, -27, 4, 0.2, Math.PI - 0.2)
    .strokePath();
}

/** A chibi employee at a desk. Bobs while working and pops a bottle when a batch is done. */
export class Worker extends Phaser.GameObjects.Container {
  private readonly person: Phaser.GameObjects.Graphics;
  private readonly bottle: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, x: number, y: number, variant: number) {
    super(scene, x, y);
    this.person = scene.add.graphics();
    drawPerson(this.person, variant);
    const desk = scene.add.graphics();
    drawDesk(desk);
    this.bottle = scene.add.graphics();
    this.bottle
      .fillStyle(pick(BottleColors, variant + 1, Palette.frame))
      .fillRoundedRect(-8, -14, 16, 24, 5);
    this.bottle.fillStyle(Palette.blush).fillRoundedRect(-5, -20, 10, 7, 2);
    this.bottle.setPosition(34, 4);
    this.add([this.person, desk, this.bottle]);
    scene.add.existing(this);
    this.startIdle(variant);
  }

  /** Small celebratory hop of the bottle; called when income arrives. */
  popBottle(): void {
    this.scene.tweens.add({
      targets: this.bottle,
      y: -14,
      duration: 160,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private startIdle(variant: number): void {
    this.scene.tweens.add({
      targets: this.person,
      y: -3,
      duration: 420 + variant * 60,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}

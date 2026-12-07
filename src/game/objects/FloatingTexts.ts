import type * as Phaser from 'phaser';
import { Palette } from '../palette';
import { FLOATING_DEPTH } from './IsoRoom';

const POOL_SIZE = 12;

/** Pooled "+123" labels that float up and fade, so ticks never allocate new objects. */
export class FloatingTexts {
  private readonly pool: Phaser.GameObjects.Text[] = [];
  private next = 0;

  constructor(private readonly scene: Phaser.Scene) {
    for (let i = 0; i < POOL_SIZE; i += 1) {
      const text = scene.add.text(0, 0, '', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '16px',
        resolution: 3,
        fontStyle: 'bold',
        color: Palette.gold,
        stroke: Palette.stroke,
        strokeThickness: 5,
      });
      text.setOrigin(0.5).setDepth(FLOATING_DEPTH).setVisible(false);
      this.pool.push(text);
    }
  }

  show(x: number, y: number, label: string): void {
    const text = this.pool.at(this.next);
    if (!text) return;
    this.next = (this.next + 1) % POOL_SIZE;
    this.scene.tweens.killTweensOf(text);
    text.setText(label).setPosition(x, y).setAlpha(1).setScale(0.6).setVisible(true);
    this.scene.tweens.add({ targets: text, scale: 1, duration: 120, ease: 'Back.easeOut' });
    this.scene.tweens.add({
      targets: text,
      y: y - 40,
      alpha: 0,
      delay: 250,
      duration: 700,
      onComplete: () => text.setVisible(false),
    });
  }
}

import type * as Phaser from 'phaser';
import { pickSproutKind, type IngredientKind } from '../../core/ingredients';
import type { Balance } from '../../data/balanceSchema';
import { isoToScreen, type ScreenPoint } from '../iso/projection';
import { drawSprout } from './Sprout';

/** How far (game px) from a sprout's centre a tap still picks it up; generous for fingers. */
const PICK_RADIUS = 28;
/** Sprouts are drawn this far above their floor point; taps are measured to that centre. */
const CENTRE_LIFT = 14;

export interface LiveSprout {
  kind: IngredientKind;
  spot: number;
  at: ScreenPoint;
  view: Phaser.GameObjects.Graphics;
}

/**
 * Ingredient sprouts that pop up on free floor spots every few seconds (up to a cap) and
 * disappear when tapped. Which kind appears comes from the balance weights in core.
 */
export class IngredientSprouts {
  private readonly live: LiveSprout[] = [];
  private readonly timer: Phaser.Time.TimerEvent;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly floor: ScreenPoint,
    private readonly spots: readonly { col: number; row: number }[],
    private readonly balance: Balance,
  ) {
    for (let i = 0; i < balance.gather.maxNodes; i += 1) this.spawn();
    this.timer = scene.time.addEvent({
      delay: balance.gather.respawnSeconds * 1000,
      loop: true,
      callback: () => {
        this.spawn();
      },
    });
  }

  destroy(): void {
    this.timer.remove();
    this.live.forEach((s) => {
      s.view.destroy();
    });
    this.live.length = 0;
  }

  /** The sprout under a tap (nearest within reach), or null if the tap missed them all. */
  find(x: number, y: number): LiveSprout | null {
    let best: LiveSprout | null = null;
    let bestDistance = PICK_RADIUS;
    for (const sprout of this.live) {
      const d = Math.hypot(sprout.at.x - x, sprout.at.y - CENTRE_LIFT - y);
      if (d <= bestDistance) {
        best = sprout;
        bestDistance = d;
      }
    }
    return best;
  }

  /** Picks the sprout up: it pops and frees its spot. */
  remove(sprout: LiveSprout): void {
    const index = this.live.indexOf(sprout);
    if (index < 0) return;
    this.live.splice(index, 1);
    this.pop(sprout.view);
  }

  /** A refused pick (bag full): the sprout wiggles and stays. */
  refuse(sprout: LiveSprout): void {
    this.scene.tweens.add({ targets: sprout.view, angle: 12, duration: 60, yoyo: true, repeat: 2 });
  }

  /** Screen point above the sprout, for floating labels. */
  static labelPoint(sprout: LiveSprout): ScreenPoint {
    return { x: sprout.at.x, y: sprout.at.y - CENTRE_LIFT };
  }

  private spawn(): void {
    if (this.live.length >= this.balance.gather.maxNodes) return;
    const taken = new Set(this.live.map((s) => s.spot));
    const free = this.spots.map((_, i) => i).filter((i) => !taken.has(i));
    const spot = free.at(Math.floor(Math.random() * free.length));
    const tile = spot === undefined ? undefined : this.spots.at(spot);
    if (spot === undefined || tile === undefined) return;
    const kind = pickSproutKind(this.balance, Math.random());
    const at = isoToScreen(this.floor, tile.col, tile.row);
    const view = drawSprout(this.scene, kind, at.x, at.y).setScale(0);
    this.scene.tweens.add({ targets: view, scale: 1, duration: 260, ease: 'Back.easeOut' });
    this.scene.tweens.add({
      targets: view,
      y: at.y - 3,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      delay: 300,
    });
    this.live.push({ kind, spot, at, view });
  }

  private pop(view: Phaser.GameObjects.Graphics): void {
    this.scene.tweens.killTweensOf(view);
    this.scene.tweens.add({
      targets: view,
      scale: 1.4,
      alpha: 0,
      duration: 180,
      onComplete: () => {
        view.destroy();
      },
    });
  }
}

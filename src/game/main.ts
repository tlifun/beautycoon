import * as Phaser from 'phaser';
import type { GameState } from '../core/state';
import type { EventBus } from '../shared/EventBus';
import { Palette } from './palette';
import { DESIGN_HEIGHT, DESIGN_WIDTH, OfficeScene } from './scenes/OfficeScene';

/** Boots Phaser into `parent`. Portrait design size, scaled to fit the screen. */
export function createGame(parent: HTMLElement, bus: EventBus, initial: GameState): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: Palette.background,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: DESIGN_WIDTH,
      height: DESIGN_HEIGHT,
    },
    scene: [new OfficeScene(bus, initial)],
  });
}

import * as Phaser from 'phaser';
import { Palette } from './palette';
import {
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  OfficeScene,
  type OfficeSceneDeps,
} from './scenes/OfficeScene';

/** Boots Phaser into `parent`. Portrait design size, scaled to fit the screen. */
export function createGame(parent: HTMLElement, deps: OfficeSceneDeps): Phaser.Game {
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
    scene: [new OfficeScene(deps)],
  });
}

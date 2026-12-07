import * as Phaser from 'phaser';
import { fillBox } from '../iso/draw';
import { isoToScreen, type ScreenPoint } from '../iso/projection';
import { BottleColors, Palette } from '../palette';
import { drawPerson } from './Worker';

const LOCAL: ScreenPoint = { x: 0, y: 0 };
const TABLE_HEIGHT = 16;
const PERSON_SCALE = 0.62;

function drawTable(g: Phaser.GameObjects.Graphics): void {
  const legs = [isoToScreen(LOCAL, -0.45, 0.4), isoToScreen(LOCAL, 0.45, 0.4)];
  legs.forEach((p) =>
    g.fillStyle(Palette.tableLeg).fillRect(p.x - 1.5, p.y - TABLE_HEIGHT, 3, TABLE_HEIGHT),
  );
  fillBox(
    g,
    LOCAL,
    { col: -0.5, row: 0, cols: 1, rows: 0.45 },
    { height: 4, colors: Palette.table, z: TABLE_HEIGHT - 4 },
  );
  const beaker = isoToScreen(LOCAL, -0.25, 0.22, TABLE_HEIGHT);
  g.fillStyle(Palette.window, 0.9).fillRoundedRect(beaker.x - 4, beaker.y - 10, 8, 10, 2);
  g.fillStyle(Palette.blush).fillRect(beaker.x - 4, beaker.y - 5, 8, 5);
}

/**
 * One lab table in the workshop. Shows a chibi employee behind it once someone is hired,
 * and a bottle on the table that hops whenever income arrives.
 */
export class Workstation extends Phaser.GameObjects.Container {
  private readonly person: Phaser.GameObjects.Graphics;
  private readonly bottle: Phaser.GameObjects.Graphics;
  private readonly seat: Phaser.GameObjects.Arc;
  private readonly bottleY: number;
  private staffed = false;

  constructor(
    scene: Phaser.Scene,
    at: ScreenPoint,
    private readonly variant: number,
  ) {
    super(scene, at.x, at.y);
    const behind = isoToScreen(LOCAL, 0, -0.2);
    this.seat = scene.add.circle(behind.x, behind.y - 8, 9, Palette.frame, 0.6);
    this.person = scene.add
      .graphics({ x: behind.x, y: behind.y })
      .setScale(PERSON_SCALE)
      .setVisible(false);
    drawPerson(this.person, variant);
    const table = scene.add.graphics();
    drawTable(table);
    const spot = isoToScreen(LOCAL, 0.2, 0.22, TABLE_HEIGHT);
    this.bottleY = spot.y;
    this.bottle = scene.add.graphics({ x: spot.x, y: spot.y });
    this.bottle
      .fillStyle(BottleColors[(variant + 1) % BottleColors.length] ?? Palette.frame)
      .fillRoundedRect(-4, -13, 8, 13, 3);
    this.bottle.fillStyle(Palette.blush).fillRoundedRect(-3, -17, 6, 5, 2);
    this.add([this.seat, this.person, table, this.bottle]);
    this.setDepth(at.y);
    scene.add.existing(this);
  }

  get isStaffed(): boolean {
    return this.staffed;
  }

  /** Seats an employee with a little pop-in animation. */
  hire(): void {
    if (this.staffed) return;
    this.staffed = true;
    this.seat.setVisible(false);
    this.person.setVisible(true).setScale(0);
    this.scene.tweens.add({
      targets: this.person,
      scale: PERSON_SCALE,
      duration: 300,
      ease: 'Back.easeOut',
    });
    this.scene.tweens.add({
      targets: this.person,
      y: this.person.y - 2,
      duration: 420 + this.variant * 60,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  /** Small celebratory hop of the bottle; called when income arrives. */
  popBottle(): void {
    if (!this.staffed) return;
    this.scene.tweens.killTweensOf(this.bottle);
    this.bottle.y = this.bottleY;
    this.scene.tweens.add({
      targets: this.bottle,
      y: this.bottleY - 10,
      duration: 160,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }
}

import type * as Phaser from 'phaser';
import { BottleColors, Palette } from '../palette';

export interface RoomRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

function drawWall(g: Phaser.GameObjects.Graphics, r: RoomRect, floorY: number): void {
  g.fillStyle(Palette.wall).fillRoundedRect(r.x, r.y, r.width, floorY - r.y, {
    tl: 24,
    tr: 24,
    bl: 0,
    br: 0,
  });
  g.fillStyle(Palette.wallStripe);
  for (let x = r.x + 16; x < r.x + r.width; x += 32) g.fillRect(x, r.y + 8, 12, floorY - r.y - 8);
}

function drawFloor(g: Phaser.GameObjects.Graphics, r: RoomRect, floorY: number): void {
  const h = r.y + r.height - floorY;
  g.fillStyle(Palette.floor).fillRoundedRect(r.x, floorY, r.width, h, {
    tl: 0,
    tr: 0,
    bl: 24,
    br: 24,
  });
  g.lineStyle(2, Palette.floorLine);
  for (let y = floorY + 28; y < r.y + r.height - 8; y += 28)
    g.lineBetween(r.x + 8, y, r.x + r.width - 8, y);
}

function drawWindow(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  g.fillStyle(Palette.frame).fillRoundedRect(x - 4, y - 4, 108, 84, 10);
  g.fillStyle(Palette.window).fillRoundedRect(x, y, 100, 76, 8);
  g.fillStyle(Palette.frame)
    .fillRect(x + 48, y, 4, 76)
    .fillRect(x, y + 36, 100, 4);
  g.fillStyle(0xffffff, 0.7)
    .fillCircle(x + 22, y + 18, 8)
    .fillCircle(x + 32, y + 18, 6);
}

function drawShelf(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  g.fillStyle(Palette.shelf).fillRoundedRect(x, y, 110, 8, 3);
  BottleColors.forEach((color, i) => {
    const bx = x + 14 + i * 34;
    g.fillStyle(color).fillRoundedRect(bx, y - 30, 18, 30, 5);
    g.fillStyle(Palette.blush).fillRoundedRect(bx + 4, y - 38, 10, 9, 3);
  });
}

function drawPlant(g: Phaser.GameObjects.Graphics, x: number, y: number): void {
  g.fillStyle(Palette.leaf)
    .fillEllipse(x - 10, y - 34, 18, 34)
    .fillEllipse(x + 10, y - 36, 18, 38)
    .fillEllipse(x, y - 44, 18, 36);
  g.fillStyle(Palette.pot).fillRoundedRect(x - 16, y - 20, 32, 24, 6);
}

/** Draws the one-room workshop with plain shapes. Returns the floor line for placing furniture. */
export function drawRoom(scene: Phaser.Scene, room: RoomRect): number {
  const floorY = room.y + room.height * 0.42;
  const g = scene.add.graphics();
  drawWall(g, room, floorY);
  drawFloor(g, room, floorY);
  drawWindow(g, room.x + 28, room.y + 34);
  drawShelf(g, room.x + room.width - 138, room.y + 96);
  drawPlant(g, room.x + room.width - 36, floorY + 6);
  return floorY;
}

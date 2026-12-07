import * as Phaser from 'phaser';

/** Finger travel (in game pixels) after which a touch counts as a drag instead of a tap. */
const DRAG_THRESHOLD = 10;

interface DragStart {
  x: number;
  y: number;
  scrollX: number;
  scrollY: number;
}

/**
 * Lets the player pan the main camera by dragging the map, and reports short touches as taps
 * (in world coordinates) so tapping and scrolling never fight each other.
 */
export class CameraDrag {
  private start: DragStart | null = null;
  private dragging = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly onTap: (worldX: number, worldY: number) => void,
  ) {
    const { input } = scene;
    input.on(Phaser.Input.Events.POINTER_DOWN, this.down);
    input.on(Phaser.Input.Events.POINTER_MOVE, this.move);
    input.on(Phaser.Input.Events.POINTER_UP, this.up);
    input.on(Phaser.Input.Events.GAME_OUT, this.cancel);
  }

  destroy(): void {
    const { input } = this.scene;
    input.off(Phaser.Input.Events.POINTER_DOWN, this.down);
    input.off(Phaser.Input.Events.POINTER_MOVE, this.move);
    input.off(Phaser.Input.Events.POINTER_UP, this.up);
    input.off(Phaser.Input.Events.GAME_OUT, this.cancel);
  }

  private readonly down = (pointer: Phaser.Input.Pointer): void => {
    const camera = this.scene.cameras.main;
    this.start = { x: pointer.x, y: pointer.y, scrollX: camera.scrollX, scrollY: camera.scrollY };
    this.dragging = false;
  };

  private readonly move = (pointer: Phaser.Input.Pointer): void => {
    const start = this.start;
    if (!start || !pointer.isDown) return;
    const dx = pointer.x - start.x;
    const dy = pointer.y - start.y;
    const camera = this.scene.cameras.main;
    if (!this.dragging) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      // Re-anchor so the map doesn't jump by the threshold distance when dragging starts.
      this.dragging = true;
      this.start = { x: pointer.x, y: pointer.y, scrollX: camera.scrollX, scrollY: camera.scrollY };
      return;
    }
    camera.setScroll(start.scrollX - dx / camera.zoom, start.scrollY - dy / camera.zoom);
  };

  private readonly up = (pointer: Phaser.Input.Pointer): void => {
    if (this.start && !this.dragging) this.onTap(pointer.worldX, pointer.worldY);
    this.cancel();
  };

  private readonly cancel = (): void => {
    this.start = null;
    this.dragging = false;
  };
}

import type Decimal from 'break_eternity.js';
import * as Phaser from 'phaser';
import { formatNumber } from '../../core/format';
import type { GameState } from '../../core/state';
import { currentLocale } from '../../i18n';
import type { EventBus } from '../../shared/EventBus';
import { GameEvent, SceneKey } from '../../shared/keys';
import { FloatingTexts } from '../objects/FloatingTexts';
import { drawRoom, type RoomRect } from '../objects/RoomBackdrop';
import { Worker } from '../objects/Worker';

export const DESIGN_WIDTH = 390;
export const DESIGN_HEIGHT = 844;

const ROOM: RoomRect = { x: 16, y: 140, width: DESIGN_WIDTH - 32, height: 466 };
/** Desk slots for the one-room workshop (max 3 staff in stage 1). */
const SLOTS = [
  { x: 112, y: 412 },
  { x: 280, y: 412 },
  { x: 196, y: 530 },
] as const;

const label = (amount: Decimal) => `+${formatNumber(amount, currentLocale())}`;

/** The main office view. Pure presentation: all rules live in core via the controller. */
export class OfficeScene extends Phaser.Scene {
  private readonly workers: Worker[] = [];
  private floating!: FloatingTexts;
  private lastTap = { x: DESIGN_WIDTH / 2, y: 400 };
  private nextWorker = 0;

  constructor(
    private readonly bus: EventBus,
    private readonly initial: GameState,
  ) {
    super(SceneKey.Office);
  }

  create(): void {
    drawRoom(this, ROOM);
    this.floating = new FloatingTexts(this);
    this.syncWorkers(this.initial.workers);
    this.setupTapZone();

    const off = [
      this.bus.on(GameEvent.StateChanged, (state) => {
        this.syncWorkers(state.workers);
      }),
      this.bus.on(GameEvent.Earned, (amount) => {
        this.onEarned(amount);
      }),
      this.bus.on(GameEvent.Tapped, (amount) => {
        this.floating.show(this.lastTap.x, this.lastTap.y - 20, label(amount));
      }),
    ];
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off.forEach((unsubscribe) => {
        unsubscribe();
      });
    });
  }

  private setupTapZone(): void {
    const zone = this.add
      .zone(ROOM.x, ROOM.y, ROOM.width, ROOM.height)
      .setOrigin(0)
      .setInteractive();
    zone.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      this.lastTap = { x: pointer.worldX, y: pointer.worldY };
      this.bus.emit(GameEvent.TapRequested, undefined);
    });
  }

  private syncWorkers(count: number): void {
    while (this.workers.length < Math.min(count, SLOTS.length)) {
      const index = this.workers.length;
      const slot = SLOTS[index];
      if (!slot) return;
      const worker = new Worker(this, slot.x, slot.y, index);
      worker.setScale(0);
      this.tweens.add({ targets: worker, scale: 1, duration: 300, ease: 'Back.easeOut' });
      this.workers.push(worker);
    }
  }

  private onEarned(amount: Decimal): void {
    if (this.workers.length === 0) return;
    this.workers.forEach((worker) => {
      worker.popBottle();
    });
    const worker = this.workers.at(this.nextWorker % this.workers.length);
    this.nextWorker += 1;
    if (worker) this.floating.show(worker.x, worker.y - 90, label(amount));
  }
}

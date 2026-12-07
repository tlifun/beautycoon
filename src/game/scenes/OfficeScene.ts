import type Decimal from 'break_eternity.js';
import * as Phaser from 'phaser';
import type { GameState } from '../../core/state';
import type { EventBus } from '../../shared/EventBus';
import { GameEvent, SceneKey } from '../../shared/keys';
import {
  DESK_SLOTS,
  LOBBY_RUG,
  MAP,
  ROOMS,
  RoomKind,
  TREES,
  WORKSHOP_PROPS,
  roomOf,
} from '../iso/layout';
import { TILE_H, TILE_W, isoToScreen, tileRectBounds, type ScreenPoint } from '../iso/projection';
import { FloatingTexts } from '../objects/FloatingTexts';
import { drawGround, floorOrigin } from '../objects/IsoGround';
import { drawRoom, type RoomLabels } from '../objects/IsoRoom';
import { addDisplay, addMixer, addPlant, addShelf, addTree } from '../objects/Props';
import { Workstation } from '../objects/Workstation';
import { CameraDrag } from '../systems/CameraDrag';

export const DESIGN_WIDTH = 390;
export const DESIGN_HEIGHT = 844;

/** How close the camera sits; >1 makes the doll-house rooms read well on a phone. */
const ZOOM = 1.15;
/** Room above the map for walls/trees, and extra scroll so the HUD never hides the map edges. */
const PAD = { side: 40, top: 320, bottom: 200 } as const;
const ORIGIN: ScreenPoint = { x: (MAP.rows * TILE_W) / 2 + PAD.side, y: PAD.top };

/** Turns an amount into display text, e.g. Korean units. Injected so the scene stays locale-agnostic. */
export type MoneyFormatter = (amount: Decimal) => string;

export interface OfficeSceneDeps {
  bus: EventBus;
  initial: GameState;
  formatMoney: MoneyFormatter;
  labels: RoomLabels;
}

/** The main isometric office map. Pure presentation: all rules live in core via the controller. */
export class OfficeScene extends Phaser.Scene {
  private readonly stations: Workstation[] = [];
  private floating: FloatingTexts | null = null;
  private lastTap = { x: 0, y: 0 };
  private nextWorker = 0;

  constructor(private readonly deps: OfficeSceneDeps) {
    super(SceneKey.Office);
  }

  create(): void {
    this.buildMap();
    const floating = new FloatingTexts(this);
    this.floating = floating;
    this.syncWorkers(this.deps.initial.workers);
    this.setupCamera();

    const drag = new CameraDrag(this, (x, y) => {
      this.lastTap = { x, y };
      this.deps.bus.emit(GameEvent.TapRequested, undefined);
    });
    const { bus } = this.deps;
    const off = [
      bus.on(GameEvent.StateChanged, (state) => {
        this.syncWorkers(state.workers);
      }),
      bus.on(GameEvent.Earned, (amount) => {
        this.onEarned(amount);
      }),
      bus.on(GameEvent.Tapped, (amount) => {
        floating.show(this.lastTap.x, this.lastTap.y - 12, this.label(amount));
      }),
    ];
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      drag.destroy();
      off.forEach((unsubscribe) => {
        unsubscribe();
      });
    });
  }

  private buildMap(): void {
    drawGround(this, ORIGIN);
    const floor = floorOrigin(ORIGIN);
    ROOMS.forEach((room) => {
      drawRoom(this, floor, room, this.deps.labels);
    });
    TREES.forEach((t) => {
      addTree(this, ORIGIN, t.col, t.row);
    });
    const { plant, shelf, mixer } = WORKSHOP_PROPS;
    addShelf(this, floor, shelf.col, shelf.row);
    addPlant(this, floor, plant.col, plant.row);
    addMixer(this, floor, mixer.col, mixer.row);
    addDisplay(this, floor, LOBBY_RUG.col + LOBBY_RUG.cols / 2, LOBBY_RUG.row + LOBBY_RUG.rows / 2);
    DESK_SLOTS.forEach((slot, index) => {
      this.stations.push(new Workstation(this, isoToScreen(floor, slot.col, slot.row), index));
    });
  }

  private setupCamera(): void {
    const map = tileRectBounds(ORIGIN, MAP.cols, MAP.rows);
    const camera = this.cameras.main;
    camera.setZoom(ZOOM);
    camera.setBounds(
      map.left - PAD.side,
      map.top - PAD.top,
      map.width + PAD.side * 2,
      map.height + PAD.top + PAD.bottom,
    );
    const { col, row, cols, rows } = roomOf(RoomKind.Workshop).rect;
    const focus = isoToScreen(ORIGIN, col + cols / 2, row + rows / 2);
    camera.centerOn(focus.x, focus.y + TILE_H);
  }

  private label(amount: Decimal): string {
    return `+${this.deps.formatMoney(amount)}`;
  }

  private syncWorkers(count: number): void {
    this.stations.slice(0, count).forEach((station) => {
      station.hire();
    });
  }

  private onEarned(amount: Decimal): void {
    const staffed = this.stations.filter((s) => s.isStaffed);
    if (staffed.length === 0) return;
    staffed.forEach((station) => {
      station.popBottle();
    });
    const station = staffed.at(this.nextWorker % staffed.length);
    this.nextWorker += 1;
    if (station) this.floating?.show(station.x, station.y - 50, this.label(amount));
  }
}

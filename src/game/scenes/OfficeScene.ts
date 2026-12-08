import type Decimal from 'break_eternity.js';
import * as Phaser from 'phaser';
import type { IngredientKind } from '../../core/ingredients';
import type { GameState } from '../../core/state';
import type { Balance } from '../../data/balanceSchema';
import type { EventBus, PressResult } from '../../shared/EventBus';
import { GameEvent, SceneKey } from '../../shared/keys';
import {
  DESK_SLOTS,
  LOBBY_RUG,
  MAP,
  ROOMS,
  RoomKind,
  SPROUT_SPOTS,
  TREES,
  WORKSHOP_PROPS,
  roomOf,
} from '../iso/layout';
import { TILE_H, TILE_W, isoToScreen, tileRectBounds, type ScreenPoint } from '../iso/projection';
import { FloatingTexts } from '../objects/FloatingTexts';
import { IngredientSprouts, type LiveSprout } from '../objects/IngredientSprouts';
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
/** Tap distance (game px) around the press machine that opens the press menu. */
const PRESS_TAP_RADIUS = 34;

/** Turns an amount into display text, e.g. Korean units. Injected so the scene stays locale-agnostic. */
export type MoneyFormatter = (amount: Decimal) => string;

/** Localised floating labels, injected for the same reason as MoneyFormatter. */
export interface SceneTexts {
  gathered: (kind: IngredientKind, accepted: boolean) => string;
  pressed: (result: PressResult) => string;
}

export interface OfficeSceneDeps {
  bus: EventBus;
  balance: Balance;
  initial: GameState;
  formatMoney: MoneyFormatter;
  labels: RoomLabels;
  texts: SceneTexts;
}

/** The main isometric office map. Pure presentation: all rules live in core via the controller. */
export class OfficeScene extends Phaser.Scene {
  private readonly stations: Workstation[] = [];
  private floating: FloatingTexts | null = null;
  /** Sprout tapped this instant, waiting for the controller to accept or refuse it. */
  private pending: LiveSprout | null = null;
  private press: ScreenPoint = { x: 0, y: 0 };
  private pressView: Phaser.GameObjects.Graphics | null = null;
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
    const { bus, balance, texts } = this.deps;
    const sprouts = new IngredientSprouts(this, floorOrigin(ORIGIN), SPROUT_SPOTS, balance);

    const drag = new CameraDrag(this, (x, y) => {
      this.onTap(sprouts, x, y);
    });
    const off = [
      bus.on(GameEvent.StateChanged, (state) => {
        this.syncWorkers(state.workers);
      }),
      bus.on(GameEvent.Earned, (amount) => {
        this.onEarned(amount);
      }),
      bus.on(GameEvent.Gathered, ({ kind, accepted }) => {
        const sprout = this.pending;
        if (!sprout) return;
        if (accepted) sprouts.remove(sprout);
        else sprouts.refuse(sprout);
        const at = IngredientSprouts.labelPoint(sprout);
        floating.show(at.x, at.y - 12, texts.gathered(kind, accepted));
      }),
      bus.on(GameEvent.Pressed, (result) => {
        this.onPressed(texts.pressed(result));
      }),
    ];
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      drag.destroy();
      sprouts.destroy();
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
    this.pressView = addMixer(this, floor, mixer.col, mixer.row);
    this.press = isoToScreen(floor, mixer.col, mixer.row);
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

  /** A tap asks to pick up the sprout under the finger, or opens the press menu when on the machine. */
  private onTap(sprouts: IngredientSprouts, x: number, y: number): void {
    const sprout = sprouts.find(x, y);
    if (sprout) {
      // The controller answers synchronously with Gathered, which removes or wiggles the sprout.
      this.pending = sprout;
      this.deps.bus.emit(GameEvent.GatherRequested, sprout.kind);
      this.pending = null;
      return;
    }
    if (Math.hypot(this.press.x - x, this.press.y - 15 - y) <= PRESS_TAP_RADIUS) {
      this.deps.bus.emit(GameEvent.PressOpenRequested, undefined);
    }
  }

  private onPressed(label: string): void {
    const view = this.pressView;
    if (view) {
      this.tweens.killTweensOf(view);
      view.setScale(1);
      this.tweens.add({ targets: view, scaleY: 0.8, scaleX: 1.1, duration: 110, yoyo: true });
    }
    this.floating?.show(this.press.x, this.press.y - 50, label);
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

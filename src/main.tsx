import { render } from 'preact';
import { GameController } from './app/GameController';
import { defaultBalance } from './data/balanceSchema';
import type { RoomSpec } from './game/iso/layout';
import { createGame } from './game/main';
import { initI18n, t } from './i18n';
import { browserStore } from './services/save/browserStore';
import { EventBus } from './shared/EventBus';
import { App } from './ui/App';
import type { SceneTexts } from './game/scenes/OfficeScene';
import { money } from './ui/formatters';
import './ui/base.css';
import './ui/controls.css';
import './ui/hud.css';
import './ui/menu.css';
import './ui/press.css';

/** Name tag for a map room, e.g. "101 공방" or "공장 · 곧 열려요". */
function roomLabel(room: RoomSpec): string {
  const name = t(`rooms.${room.kind}`);
  return room.unlocked
    ? t('rooms.open_tag', { number: room.number, name })
    : t('rooms.locked_tag', { name });
}

/** Floating labels on the map, e.g. "꽃잎 +1" or "+3". */
const sceneTexts: SceneTexts = {
  gathered: (kind, accepted) =>
    accepted ? t('ingredient.gained', { name: t(`ingredient.${kind}`) }) : t('ingredient.bag_full'),
  pressed: (result) =>
    t(result.auto ? 'press.auto_made' : 'press.made', {
      count: defaultBalance.press.unitsPerBatch,
    }),
};

function boot(): void {
  const root = document.getElementById('root');
  const gameHost = document.getElementById('game');
  const uiHost = document.getElementById('ui');
  if (!root || !gameHost || !uiHost) throw new Error('Missing #root, #game or #ui element');

  initI18n(navigator.language);
  const bus = new EventBus();
  const controller = new GameController({
    balance: defaultBalance,
    bus,
    store: browserStore(),
    clock: () => Date.now(),
  });

  createGame(gameHost, {
    bus,
    balance: defaultBalance,
    texts: sceneTexts,
    initial: controller.current,
    formatMoney: money,
    labels: roomLabel,
  });
  render(<App balance={defaultBalance} controller={controller} bus={bus} />, uiHost);
  controller.start();

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') controller.pause();
    else controller.resume();
  });
  window.addEventListener('pagehide', () => {
    controller.save();
  });
}

boot();

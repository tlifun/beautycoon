import { render } from 'preact';
import { GameController } from './app/GameController';
import { defaultBalance } from './data/balanceSchema';
import type { RoomSpec } from './game/iso/layout';
import { createGame } from './game/main';
import { initI18n, t } from './i18n';
import { browserStore } from './services/save/browserStore';
import { EventBus } from './shared/EventBus';
import { App } from './ui/App';
import { money } from './ui/formatters';
import './ui/base.css';
import './ui/controls.css';
import './ui/hud.css';
import './ui/menu.css';

/** Name tag for a map room, e.g. "101 공방" or "공장 · 곧 열려요". */
function roomLabel(room: RoomSpec): string {
  const name = t(`rooms.${room.kind}`);
  return room.unlocked
    ? t('rooms.open_tag', { number: room.number, name })
    : t('rooms.locked_tag', { name });
}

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

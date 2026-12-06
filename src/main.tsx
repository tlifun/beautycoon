import { render } from 'preact';
import { GameController } from './app/GameController';
import { defaultBalance } from './data/balanceSchema';
import { createGame } from './game/main';
import { initI18n } from './i18n';
import { browserStore } from './services/save/browserStore';
import { EventBus } from './shared/EventBus';
import { App } from './ui/App';
import { money } from './ui/formatters';
import './ui/base.css';
import './ui/controls.css';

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

  createGame(gameHost, bus, controller.current, money);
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

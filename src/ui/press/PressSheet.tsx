import { useState } from 'preact/hooks';
import type { GameController } from '../../app/GameController';
import { canAfford } from '../../core/ingredients';
import { findRecipe } from '../../core/press';
import type { GameState } from '../../core/state';
import type { Balance } from '../../data/balanceSchema';
import { t } from '../../i18n';
import { BagRow } from './BagRow';
import { PressGame } from './PressGame';
import { RecipeCard } from './RecipeCard';

interface PressSheetProps {
  balance: Balance;
  state: GameState;
  controller: GameController;
  onClose: () => void;
}

/** The press menu: pick a recipe, then play the timing mini-game to make one batch. */
export function PressSheet({ balance, state, controller, onClose }: PressSheetProps) {
  const [recipeId, setRecipeId] = useState<string | null>(null);
  /** Bumped on "again" so the mini-game remounts with a fresh needle. */
  const [round, setRound] = useState(0);
  const recipe = recipeId === null ? null : findRecipe(balance, recipeId);

  return (
    <div class="sheet-backdrop" onClick={onClose}>
      <section
        class="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="press-title"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <header class="sheet-header">
          <h2 id="press-title">{t('press.title')}</h2>
          <button type="button" class="round-btn" aria-label={t('menu.close')} onClick={onClose}>
            ✕
          </button>
        </header>
        <BagRow bag={state.ingredients} stock={state.stockUnits} />
        {state.autoPressOwned && <p class="auto-note">⚙️ {t('press.auto_on')}</p>}
        {recipe === null ? (
          balance.recipes.map((r) => (
            <RecipeCard
              key={r.id}
              recipe={r}
              bag={state.ingredients}
              unitsPerBatch={balance.press.unitsPerBatch}
              onMake={() => {
                setRecipeId(r.id);
              }}
            />
          ))
        ) : (
          <PressGame
            key={round}
            balance={balance}
            recipe={recipe}
            canRepeat={canAfford(state.ingredients, recipe)}
            onPress={(position) => controller.press(recipe.id, position)}
            onAgain={() => {
              setRound((n) => n + 1);
            }}
            onBack={() => {
              setRecipeId(null);
            }}
          />
        )}
      </section>
    </div>
  );
}

import { canAfford, recipeInputs, type Inventory } from '../../core/ingredients';
import type { Recipe } from '../../data/balanceSchema';
import { t } from '../../i18n';
import { money } from '../formatters';
import { INGREDIENT_ICON } from './BagRow';

interface RecipeCardProps {
  recipe: Recipe;
  bag: Inventory;
  unitsPerBatch: number;
  onMake: () => void;
}

/** One recipe: what it needs (with how many you have) and a Make button. */
export function RecipeCard({ recipe, bag, unitsPerBatch, onMake }: RecipeCardProps) {
  const ready = canAfford(bag, recipe);
  return (
    <div class="recipe">
      <div class="recipe-body">
        <span class="action-title">{t(`recipe.${recipe.id}`)}</span>
        <span class="recipe-needs">
          {t('press.need')}
          {recipeInputs(recipe).map(([kind, amount]) => (
            <span key={kind} class={bag[kind] >= amount ? 'need ok' : 'need'}>
              <span aria-hidden="true">{INGREDIENT_ICON[kind]}</span>
              {t(`ingredient.${kind}`)} {Math.min(bag[kind], amount)}/{amount}
            </span>
          ))}
        </span>
        <span class="action-desc">
          {t('press.units', { count: unitsPerBatch, value: money(recipe.unitValue) })}
        </span>
      </div>
      <button type="button" class="primary recipe-make" disabled={!ready} onClick={onMake}>
        {t('press.make')}
      </button>
    </div>
  );
}

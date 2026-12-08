import { INGREDIENT_KINDS, type IngredientKind, type Inventory } from '../../core/ingredients';
import { t } from '../../i18n';

/** Emoji stand-ins for ingredient art until purchased assets arrive. */
export const INGREDIENT_ICON: Record<IngredientKind, string> = {
  petal: '🌸',
  aloe: '🌵',
  herb: '🌿',
};

interface BagRowProps {
  bag: Inventory;
  /** Finished units waiting to be sold, shown after the ingredients. */
  stock: number;
}

/** Ingredient counts and stock, shown on the main screen and in the press menu. */
export function BagRow({ bag, stock }: BagRowProps) {
  return (
    <div class="bag-row" aria-label={t('press.bag')}>
      {INGREDIENT_KINDS.map((kind) => (
        <span key={kind} class="bag-chip" title={t(`ingredient.${kind}`)}>
          <span aria-hidden="true">{INGREDIENT_ICON[kind]}</span>
          <span class="sr-only">{t(`ingredient.${kind}`)}</span>
          {bag[kind]}
        </span>
      ))}
      <span class="bag-chip bag-stock">
        <span aria-hidden="true">🧴</span>
        {t('press.stock', { count: Math.floor(stock) })}
      </span>
    </div>
  );
}

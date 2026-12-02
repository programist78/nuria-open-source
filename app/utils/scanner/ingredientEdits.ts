type EditableIngredient = {
  name: string;
  calories: string;
  portion: string;
};

export type Ingredient = EditableIngredient & { id: number };

type IngredientPayload = {
  title: string;
  calories: number;
  portion: string;
};

export function getChangedIngredients(
  ingredients: readonly EditableIngredient[],
  originalIngredients: readonly IngredientPayload[],
): IngredientPayload[] | null {
  const payload = ingredients.map(({ name, calories, portion }) => ({
    title: name,
    calories: Number(calories),
    portion,
  }));

  const isUnchanged =
    payload.length === originalIngredients.length &&
    payload.every(({ title, calories, portion }, index) => {
      const original = originalIngredients[index];
      return (
        title === original.title &&
        calories === original.calories &&
        portion === original.portion
      );
    });

  return isUnchanged ? null : payload;
}

export function applyIngredientDraft(
  ingredients: readonly Ingredient[],
  draft: EditableIngredient,
  editingId: number | null,
): Ingredient[] | null {
  const name = draft.name.trim();
  const calories = draft.calories.trim();
  const portion = draft.portion.trim();
  if (!name || !calories || !portion) return null;

  const fields = { name, calories, portion };
  if (editingId === null) {
    return [...ingredients, { id: Date.now(), ...fields }];
  }

  return ingredients.map((ingredient) =>
    ingredient.id === editingId ? { id: ingredient.id, ...fields } : ingredient,
  );
}

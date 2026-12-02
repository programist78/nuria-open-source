const nutrientFields = [
    'calories',
    'proteinG',
    'carbsG',
    'fatsG',
    'fiberG',
    'sugarG',
    'sodiumMg',
] as const;

type NutrientField = (typeof nutrientFields)[number];
type PortionNutrition = Partial<Record<NutrientField | 'grams', number | null>>;

export function scalePortionNutrition(
    current: PortionNutrition,
    previousPortions: number,
    nextPortions: number
): Partial<Record<NutrientField | 'grams', number>> {
    const scale = (value: number) => value / previousPortions * nextPortions;
    const updated: Partial<Record<NutrientField | 'grams', number>> = {
        grams: scale(current.grams ?? 0),
    };

    for (const field of nutrientFields) {
        const value = current[field];
        // Stored nulls count as zero. A missing nutrient still produces an invalid update.
        updated[field] = scale(value === null ? 0 : value ?? NaN);
    }

    return updated;
}

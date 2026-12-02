type Calories = { calories?: number | null };

type FoodNutrition = Calories & {
    proteinG?: number | null;
    carbsG?: number | null;
    fatsG?: number | null;
    fiberG?: number | null;
    sugarG?: number | null;
    sodiumMg?: number | null;
    healthScore?: number | null;
};

export function sumCalories(entries: readonly Calories[]) {
    return entries.reduce((sum, entry) => sum + (entry.calories || 0), 0);
}

function sumFoodNutrition(foods: readonly FoodNutrition[]) {
    const totals = {
        calories: 0,
        protein: 0,
        carbs: 0,
        fats: 0,
        fiber: 0,
        sugar: 0,
        sodium: 0,
    };

    for (const food of foods) {
        totals.calories += food.calories || 0;
        totals.protein += food.proteinG || 0;
        totals.carbs += food.carbsG || 0;
        totals.fats += food.fatsG || 0;
        totals.fiber += food.fiberG || 0;
        totals.sugar += food.sugarG || 0;
        totals.sodium += food.sodiumMg || 0;
    }

    return totals;
}

export function sumMealNutrition(
    scannedFoods: readonly FoodNutrition[],
    barcodedFoods: readonly FoodNutrition[]
) {
    const scanned = sumFoodNutrition(scannedFoods);
    const barcoded = sumFoodNutrition(barcodedFoods);

    // Keep source totals separate until the final addition to preserve rounding.
    return {
        calories: scanned.calories + barcoded.calories,
        protein: scanned.protein + barcoded.protein,
        carbs: scanned.carbs + barcoded.carbs,
        fats: scanned.fats + barcoded.fats,
        fiber: scanned.fiber + barcoded.fiber,
        sugar: scanned.sugar + barcoded.sugar,
        sodium: scanned.sodium + barcoded.sodium,
    };
}

export function averageMealHealthScore(
    ...foodGroups: ReadonlyArray<readonly FoodNutrition[]>
) {
    let count = 0;
    let total = 0;
    for (const foods of foodGroups) {
        for (const { healthScore } of foods) {
            if (healthScore == null) continue;
            total += healthScore;
            count++;
        }
    }

    return count ? total / count : 0;
}

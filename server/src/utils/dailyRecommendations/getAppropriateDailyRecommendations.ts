import {
    DailyRecommendationsDto,
    Gender,
    GetAppropriateDailyRecommendationsInput,
    Goal,
    HowManyWorkouts,
    SpecificDiet,
} from '../../generated/graphql';
import { calculateHealthScore } from './calculateHealthScore';

/**
 * Calculate daily recommendations based on scientific research
 * Sources:
 * - Mifflin-St Jeor equation for BMR (most accurate)
 * - TDEE calculation with activity multipliers
 * - NHLBI guidelines for weight management
 * - Harvard Health and PubMed research on macronutrient distribution
 */
export const getAppropriateDailyRecommendations = (
    input: GetAppropriateDailyRecommendationsInput
): DailyRecommendationsDto => {
    try {
        const {
            gender,
            howManyWorkouts,
            heightInCm,
            weightInKg,
            bornDate,
            goal,
            speedPerWeek,
            specificDiet,
        } = input;

        // Calculate age from birthdate
        const age = new Date().getFullYear() - new Date(bornDate).getFullYear();

        // Step 1: Calculate BMR using Mifflin-St Jeor equation (most accurate formula)
        const bmr = calculateBMR(gender, weightInKg, heightInCm, age);

        // Step 2: Calculate TDEE (Total Daily Energy Expenditure)
        const activityMultiplier = getActivityMultiplier(howManyWorkouts);
        const ageAdjustment = getAgeAdjustmentForActivity(age);
        const tdee = bmr * activityMultiplier * ageAdjustment;

        // Step 3: Adjust calories based on goal and speed
        const targetCalories = adjustCaloriesForGoal(
            tdee,
            goal,
            speedPerWeek ?? 0,
            gender,
            weightInKg
        );

        // Step 4: Calculate macronutrients based on diet type and goal
        const macros = calculateMacronutrients(
            targetCalories,
            specificDiet,
            goal,
            weightInKg
        );

        // Step 5: Calculate health score
        const healthScore = calculateHealthScore(
            targetCalories,
            tdee,
            goal,
            speedPerWeek ?? 0,
            weightInKg,
            heightInCm,
            age,
            specificDiet
        );

        return {
            calories: Math.round(targetCalories * 10) / 10,
            protein: Math.round(macros.protein * 10) / 10,
            carbs: Math.round(macros.carbs * 10) / 10,
            fats: Math.round(macros.fats * 10) / 10,
            healthScore: Math.round(healthScore * 10) / 10,
            fiber: Math.round(macros.fiber * 10) / 10,
            sugar: Math.round(macros.sugar * 10) / 10,
            sodium: Math.round(macros.sodium * 10) / 10,
        };
    } catch (error) {
        console.error('Error calculating daily recommendations:', error);
        throw error;
    }
};

/**
 * Calculate Basal Metabolic Rate using Mifflin-St Jeor equation
 * This is the most accurate formula according to research
 * Source: https://pubmed.ncbi.nlm.nih.gov/2305711/
 */
function calculateBMR(
    gender: Gender,
    weightInKg: number,
    heightInCm: number,
    age: number
): number {
    const baseCalculation =
        10 * weightInKg + 6.25 * heightInCm - 5 * age;

    // Men: BMR = 10W + 6.25H - 5A + 5
    // Women: BMR = 10W + 6.25H - 5A - 161
    // Other: Use average between male and female
    switch (gender) {
        case Gender.Male:
            return baseCalculation + 5;
        case Gender.Female:
            return baseCalculation - 161;
        case Gender.Other:
            return baseCalculation - 78; // Average of +5 and -161
        default:
            return baseCalculation - 78;
    }
}

/**
 * Get activity multiplier based on workout frequency
 * Source: NHLBI Obesity Guidelines
 */
function getActivityMultiplier(howManyWorkouts: HowManyWorkouts): number {
    switch (howManyWorkouts) {
        case HowManyWorkouts.ZeroTwo:
            return 1.375; // Light activity (1-3 workouts/week)
        case HowManyWorkouts.ThreeFive:
            return 1.55; // Moderate activity (3-5 workouts/week)
        case HowManyWorkouts.SixPlus:
            return 1.725; // High activity (6-7 workouts/week)
        default:
            return 1.375;
    }
}

/**
 * Get age adjustment multiplier for activity level
 * Younger people typically have higher activity intensity and better recovery
 * Older people need longer recovery and typically have lower workout intensity
 * Source: Age-related metabolic and activity research
 */
function getAgeAdjustmentForActivity(age: number): number {
    if (age < 30) {
        return 1.0; // No adjustment for young adults
    } else if (age < 40) {
        return 0.99; // Minimal adjustment (1% reduction)
    } else if (age < 50) {
        return 0.975; // 2.5% reduction
    } else if (age < 60) {
        return 0.95; // 5% reduction
    } else if (age < 70) {
        return 0.92; // 8% reduction
    } else {
        return 0.88; // 12% reduction for 70+
    }
}

/**
 * Adjust calories based on goal and desired speed
 * 1 kg of fat ≈ 7700 kcal
 * Source: https://www.nhlbi.nih.gov/files/docs/guidelines/ob_gdlns.pdf
 */
function adjustCaloriesForGoal(
    tdee: number,
    goal: Goal,
    speedPerWeek: number,
    gender: Gender,
    currentWeight: number
): number {
    // Calculate daily calorie adjustment needed
    // speedPerWeek is in kg, so we multiply by 7700 (kcal per kg) and divide by 7 (days)
    const dailyAdjustment = (speedPerWeek * 7700) / 7;

    let targetCalories: number;

    switch (goal) {
        case Goal.LoseWeight:
            targetCalories = tdee - dailyAdjustment;
            break;
        case Goal.GainWeight:
            targetCalories = tdee + dailyAdjustment;
            break;
        case Goal.MaintainWeight:
        default:
            targetCalories = tdee;
            break;
    }

    // Apply minimum calorie thresholds for safety
    // Source: Harvard Health, NHLBI guidelines
    const minCalories = gender === Gender.Female ? 1200 : 1500;

    // For very low weights, adjust minimum accordingly (not below 1000)
    const adjustedMinCalories = Math.max(
        1000,
        Math.min(minCalories, currentWeight * 15)
    );

    // Apply maximum deficit/surplus limits
    // Maximum healthy deficit: 1000 kcal/day (1 kg/week weight loss)
    // Maximum healthy surplus: 500 kcal/day (0.5 kg/week weight gain)
    if (goal === Goal.LoseWeight) {
        const maxDeficit = 1000;
        targetCalories = Math.max(
            adjustedMinCalories,
            Math.max(targetCalories, tdee - maxDeficit)
        );
    } else if (goal === Goal.GainWeight) {
        const maxSurplus = 500;
        targetCalories = Math.min(targetCalories, tdee + maxSurplus);
    }

    return targetCalories;
}

/**
 * Calculate macronutrient distribution based on diet type and goal
 * Sources:
 * - https://pubmed.ncbi.nlm.nih.gov/28630601/ (ISSN Position Stand)
 * - Harvard Health nutrition guidelines
 * - Research on various diet types
 * - USDA Dietary Guidelines (fiber)
 * - WHO Guidelines (sugar)
 * - American Heart Association (sodium)
 */
function calculateMacronutrients(
    calories: number,
    diet: SpecificDiet,
    goal: Goal,
    weightInKg: number
): { protein: number; carbs: number; fats: number; fiber: number; sugar: number; sodium: number } {
    // Define protein needs based on goal (g per kg body weight)
    // Scientific consensus: 1.6-2.4 g/kg for active individuals
    let proteinPerKg: number;
    switch (goal) {
        case Goal.LoseWeight:
            proteinPerKg = 2.2; // Higher protein preserves muscle during deficit
            break;
        case Goal.GainWeight:
            proteinPerKg = 2.3; // Higher protein for muscle growth
            break;
        case Goal.MaintainWeight:
        default:
            proteinPerKg = 1.8; // Maintenance protein
            break;
    }

    // Adjust for plant-based diets (slightly higher protein for lower bioavailability)
    if (diet === SpecificDiet.Vegan || 
        diet === SpecificDiet.Vegetarian || 
        diet === SpecificDiet.Pescetarian) {
        proteinPerKg = Math.max(proteinPerKg, 1.8);
    }

    // Calculate protein in grams based on body weight (evidence-based approach)
    const proteinGrams = weightInKg * proteinPerKg;
    const proteinCalories = proteinGrams * 4;

    // Remaining calories to distribute between fats and carbs
    const remainingCalories = calories - proteinCalories;

    // Define fat/carb ratio for remaining calories based on diet type
    let fatRatioOfRemaining: number;

    switch (diet) {
        case SpecificDiet.Keto:
            // Ketogenic: Very high fat, minimal carbs
            // ~90% of remaining as fat, ~10% as carbs
            fatRatioOfRemaining = 0.90;
            break;

        case SpecificDiet.LowCarb:
            // Low carb: Higher fat, lower carbs
            // ~60% of remaining as fat, ~40% as carbs
            fatRatioOfRemaining = 0.60;
            break;

        case SpecificDiet.Mediterranean:
            // Mediterranean: Moderate fat (healthy fats)
            // ~45% of remaining as fat, ~55% as carbs
            fatRatioOfRemaining = 0.45;
            break;

        case SpecificDiet.Vegan:
        case SpecificDiet.Vegetarian:
        case SpecificDiet.Pescetarian:
            // Plant-based: Lower fat, higher carbs
            // ~35% of remaining as fat, ~65% as carbs
            fatRatioOfRemaining = 0.35;
            break;

        case SpecificDiet.Classic:
        default:
            // Balanced diet: Classic distribution
            // ~40% of remaining as fat, ~60% as carbs
            fatRatioOfRemaining = 0.40;
            break;
    }

    // Calculate fats and carbs from remaining calories
    const fatCalories = remainingCalories * fatRatioOfRemaining;
    const carbCalories = remainingCalories * (1 - fatRatioOfRemaining);

    const fatGrams = fatCalories / 9;
    const carbGrams = carbCalories / 4;

    // Calculate fiber recommendation (USDA Dietary Guidelines)
    // Women: 25g/day, Men: 38g/day, adjusted based on calories
    // General formula: 14g per 1000 kcal
    const fiberGrams = (calories / 1000) * 14;

    // Calculate sugar recommendation (WHO Guidelines)
    // Should be less than 10% of total calories
    // Preferably less than 5% (25g for 2000 kcal diet)
    // We use 8% as a moderate target
    const sugarGrams = (calories * 0.08) / 4; // 8% of calories, divided by 4 kcal/g

    // Calculate sodium recommendation (American Heart Association)
    // General population: 2300mg/day
    // Ideal: 1500mg/day
    // We scale based on calories: 1.15mg per calorie
    const sodiumMg = calories * 1.15;

    return {
        protein: Math.max(0, proteinGrams),
        carbs: Math.max(0, carbGrams),
        fats: Math.max(0, fatGrams),
        fiber: Math.max(0, fiberGrams),
        sugar: Math.max(0, sugarGrams),
        sodium: Math.max(0, sodiumMg),
    };
}

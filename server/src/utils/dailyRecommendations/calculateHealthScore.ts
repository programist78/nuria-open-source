import { Goal, SpecificDiet } from '../../generated/graphql';

/**
 * Calculate health score (0-100) based on how healthy/sustainable the plan is
 * Factors:
 * - Reasonable calorie deficit/surplus
 * - Appropriate rate of weight change (relative to current weight)
 * - BMI-adjusted safety checks
 * - Age-appropriate recommendations
 * - Diet sustainability
 */
export function calculateHealthScore(
    targetCalories: number,
    tdee: number,
    goal: Goal,
    speedPerWeek: number,
    currentWeight: number,
    heightInCm: number,
    age: number,
    diet: SpecificDiet
): number {
    let score = 100;

    // Calculate BMI for context
    const heightInM = heightInCm / 100;
    const bmi = currentWeight / (heightInM * heightInM);

    // 1. Check calorie deficit/surplus reasonableness (max 30 points deduction)
    const calorieChange = Math.abs(targetCalories - tdee);
    if (goal !== Goal.MaintainWeight) {
        if (calorieChange > 800) {
            score -= 30;
        } else if (calorieChange > 600) {
            score -= 20;
        } else if (calorieChange > 400) {
            score -= 10;
        }
        // Bonus for moderate approach
        if (calorieChange >= 300 && calorieChange <= 500) {
            score += 5;
        }
    }

    // 2. Check speed of weight change relative to current weight (max 25 points deduction)
    if (goal !== Goal.MaintainWeight) {
        // Calculate relative weekly weight change (as percentage of body weight)
        const relativeSpeedPercent = (speedPerWeek / currentWeight) * 100;

        if (goal === Goal.LoseWeight) {
            // Adjust acceptable speed based on BMI
            // Higher BMI allows for slightly faster weight loss
            let maxHealthySpeed = 1.0; // kg/week for normal BMI
            let optimalMaxSpeed = 0.8;

            if (bmi >= 35) {
                // Severe obesity: can lose faster under supervision
                maxHealthySpeed = 1.5;
                optimalMaxSpeed = 1.2;
            } else if (bmi >= 30) {
                // Obesity: slightly faster is acceptable
                maxHealthySpeed = 1.2;
                optimalMaxSpeed = 1.0;
            } else if (bmi < 25) {
                // Normal or low weight: must be more careful
                maxHealthySpeed = 0.75;
                optimalMaxSpeed = 0.6;
            }

            // Check for dangerously low weight individuals
            if (currentWeight < 50) {
                // Extra caution for low weight
                maxHealthySpeed = Math.min(maxHealthySpeed, 0.5);
                if (speedPerWeek > 0.5) {
                    score -= 30; // Very dangerous
                }
            }

            // Relative speed check (should not exceed 1% of body weight per week)
            if (relativeSpeedPercent > 1.5) {
                score -= 25; // Too fast relative to body weight
            } else if (relativeSpeedPercent > 1.0) {
                score -= 15;
            }

            // Absolute speed check
            if (speedPerWeek > maxHealthySpeed + 0.3) {
                score -= 25; // Too fast
            } else if (speedPerWeek > maxHealthySpeed) {
                score -= 15;
            } else if (speedPerWeek < 0.25) {
                score -= 10; // Too slow, might lose motivation
            } else if (speedPerWeek >= 0.5 && speedPerWeek <= optimalMaxSpeed) {
                score += 5; // Optimal range
            }
        } else if (goal === Goal.GainWeight) {
            // Weight gain should be slower and more controlled
            // Relative speed check
            if (relativeSpeedPercent > 1.0) {
                score -= 25; // Too fast, mostly fat gain
            } else if (relativeSpeedPercent > 0.7) {
                score -= 15;
            }

            // Absolute speed check
            if (speedPerWeek > 0.7) {
                score -= 20; // Too fast, mostly fat gain
            } else if (speedPerWeek > 0.5) {
                score -= 10;
            } else if (speedPerWeek >= 0.25 && speedPerWeek <= 0.5) {
                score += 5; // Optimal range
            }
        }
    }

    // 3. Age-appropriate calorie and activity checks (max 15 points deduction)
    if (age >= 60) {
        // Older adults need extra caution with aggressive diets
        if (goal === Goal.LoseWeight && speedPerWeek > 0.7) {
            score -= 15; // Too aggressive for older adults
        }
        // Very low calories are more dangerous for older adults
        if (targetCalories < 1400) {
            score -= 10;
        }
    } else if (age >= 50) {
        if (goal === Goal.LoseWeight && speedPerWeek > 0.9) {
            score -= 10;
        }
    }

    // Bonus for age-appropriate moderate approach
    if (age >= 50 && goal === Goal.LoseWeight) {
        if (speedPerWeek >= 0.4 && speedPerWeek <= 0.6) {
            score += 5; // Optimal for older adults
        }
    }

    // 4. Diet sustainability bonus (max 10 points)
    switch (diet) {
        case SpecificDiet.Mediterranean:
            score += 10; // Most sustainable and researched
            break;
        case SpecificDiet.Classic:
            score += 8;
            break;
        case SpecificDiet.Vegetarian:
        case SpecificDiet.Pescetarian:
            score += 7;
            break;
        case SpecificDiet.LowCarb:
            score += 5;
            break;
        case SpecificDiet.Vegan:
            score += 5;
            break;
        case SpecificDiet.Keto:
            score += 3; // Harder to maintain long-term
            break;
    }

    // 5. Check minimum calorie safety (BMI and weight-adjusted)
    if (targetCalories < 1000) {
        score -= 40; // Dangerously low
    } else if (targetCalories < 1200) {
        score -= 20;
    }

    // Extra penalties for underweight individuals with low calories
    if (bmi < 18.5 && targetCalories < 1500) {
        score -= 30; // Underweight + low calories is dangerous
    }

    // 6. Check for extreme calorie restriction relative to TDEE
    const calorieDeficitPercent = ((tdee - targetCalories) / tdee) * 100;
    if (goal === Goal.LoseWeight && calorieDeficitPercent > 40) {
        score -= 20; // More than 40% deficit is too extreme
    } else if (goal === Goal.LoseWeight && calorieDeficitPercent > 30) {
        score -= 10;
    }

    // Ensure score is between 0 and 100
    return Math.max(0, Math.min(100, score));
}

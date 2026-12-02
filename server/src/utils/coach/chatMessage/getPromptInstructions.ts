import {
    ChatMessageFeature,
    CreateChatMessageInput,
} from '../../../generated/graphql';
import { IUserInfo } from '../../../types/IUserInfo';

/**
 * Generates feature-specific instructions for the AI coach.
 * Each feature has a clear structure with:
 * - TASK: What the AI should do
 * - CONTEXT: User-provided information
 * - OUTPUT FORMAT: Expected response structure
 */
export const getPromptInstructions = (
    input: CreateChatMessageInput,
    userInfo: IUserInfo
): string => {
    const ctx = getUserContextInstructions(userInfo);
    const comment = input.text ? `\nUser comment: "${input.text}"` : '';

    switch (input.feature) {
        case ChatMessageFeature.ChooseBestProducts:
            return `
TASK: Compare food products from image, help user choose best option.
${ctx}${comment}

RULES:
- Rank products BEST→WORST for this user's goals/diet
- Consider nutrition, ingredients quality, price

OUTPUT (markdown):
| Product | Information | Score (1-10) |
+ 2-3 sentence summary with top pick recommendation.
`;

        case ChatMessageFeature.CreateMealPlan:
            return `
TASK: Create personalized meal plan matching user's goals.
${ctx}${comment}

RULES:
- Match caloric/macro requirements
- Respect diet restrictions
- Include meal prep tips

OUTPUT (markdown):
# Overview (brief)
# Meal Prep (3-5 make-ahead dishes)
# Daily Schedule (table per day: Meal|Dish|Cal,Protein,Carbs,Fats)
# Tips (2-3 practical)
`;

        case ChatMessageFeature.CreateRecipe:
            return `
TASK: Create healthy recipe based on request/image.
${ctx}${comment}

RULES:
- Align with user's diet/goals
- Clear step-by-step instructions
- Include nutrition per serving

OUTPUT (markdown):
# Recipe Name
## Nutrition (table: Cal|Protein|Carbs|Fats|Fiber)
## Ingredients (with measurements)
## Instructions (numbered steps with times)
## Tips (optional substitutions)
`;

        case ChatMessageFeature.GetMealIdeas:
            return `
TASK: Generate 5-7 meal ideas from provided context/image.
${ctx}${comment}

RULES:
- Mix of quick and elaborate options
- Align with user's diet/goals
- Include prep time and calories

OUTPUT (markdown):
For each idea:
**Meal Name** - Prep: Xmin | ~X kcal
Brief description + why it fits user's goals.
`;

        case ChatMessageFeature.PickDinner:
            return `
TASK: Recommend best dinner for tonight.
${ctx}${comment}

RULES:
- ONE main recommendation with recipe
- 2 quick alternatives
- Practical and achievable tonight

OUTPUT (markdown):
# Main: **Dish Name**
Nutrition table | Why it fits | Quick recipe (5-7 steps)
## Alternatives (2 options with calories)
`;

        case ChatMessageFeature.ScanFoodToxicity:
            return `
TASK: Analyze product label for harmful ingredients.
${ctx}${comment}

RULES:
- Identify concerning additives/chemicals
- Evidence-based, no fear-mongering
- Consider user's restrictions

OUTPUT (markdown):
# Product Name - Safety Score: X/10
## Concerns (table: Ingredient|Level|Why)
## Positives
## Verdict (eat or not + alternatives)
`;

        case ChatMessageFeature.GetResources:
            return `
TASK: Provide nutrition education on user's topic.
${ctx}${comment}

RULES:
- Science-based, no medical advice
- Practical and actionable
- Clear explanations

OUTPUT (markdown):
# Topic
## Quick Answer (2-3 sentences)
## Details
## Key Takeaways (bullets)
## Action Steps
`;

        default:
            return `
TASK: Answer user's nutrition question.
${ctx}${comment}

Provide personalized, actionable advice in markdown.
`;
    }
};

const getUserContextInstructions = (userInfo: IUserInfo): string => {
    const age = userInfo.bornDate ? calculateAge(userInfo.bornDate) : '?';
    const weight = userInfo.weightInKg ? `${userInfo.weightInKg}kg` : '';
    const goalWeight = userInfo.goalWeightInKg
        ? `→${userInfo.goalWeightInKg}kg`
        : '';

    return `
USER: ${formatEnumValue(userInfo.gender)}, ${age}y, ${
        userInfo.heightInCm
    }cm, ${weight}${goalWeight}
Goal: ${formatEnumValue(userInfo.goal)} | Diet: ${formatEnumValue(
        userInfo.specificDiet
    )} | Activity: ${formatWorkoutLevel(userInfo.howManyWorkouts)}`;
};

const calculateAge = (bornDate: Date): number => {
    const today = new Date();
    const birth = new Date(bornDate);
    let age = today.getFullYear() - birth.getFullYear();
    if (
        today.getMonth() < birth.getMonth() ||
        (today.getMonth() === birth.getMonth() &&
            today.getDate() < birth.getDate())
    ) {
        age--;
    }
    return age;
};

const formatEnumValue = (value: string | undefined | null): string => {
    if (!value) return '-';
    return value
        .toLowerCase()
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
};

const formatWorkoutLevel = (workouts: string | undefined | null): string => {
    switch (workouts) {
        case 'ZERO_TWO':
            return 'Low';
        case 'THREE_FIVE':
            return 'Moderate';
        case 'SIX_PLUS':
            return 'High';
        default:
            return '-';
    }
};

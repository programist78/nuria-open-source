import { ChatMessageFeature } from '../../../generated/graphql';

export const toChatTitle = (feature?: ChatMessageFeature | null): string => {
    switch (feature) {
        case ChatMessageFeature.ChooseBestProducts:
            return 'Choose Best Products';
        case ChatMessageFeature.CreateMealPlan:
            return 'Create Meal Plan';
        case ChatMessageFeature.CreateRecipe:
            return 'Create Recipe';
        case ChatMessageFeature.GetMealIdeas:
            return 'Get Meal Ideas';
        case ChatMessageFeature.PickDinner:
            return 'Pick Dinner';
        case ChatMessageFeature.ScanFoodToxicity:
            return 'Scan Food Toxicity';
        case ChatMessageFeature.GetResources:
            return 'Get Resources';
        default:
            return 'Question';
    }
};

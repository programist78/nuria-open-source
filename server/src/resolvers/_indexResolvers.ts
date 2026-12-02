import userQueryResolver from './users/userQueryResolver';
import userMutationResolver from './users/userMutationResolver';
import dailyRecommendationsQueryResolver from './dailyRecommendations/dailyRecommendationsQueryResolver';
import dailyRecommendationsMutationResolver from './dailyRecommendations/dailyRecommendationsMutationResolver';
import userInfoQueryResolver from './userInfo/userInfoQueryResolver';
import userInfoMutationResolver from './userInfo/userInfoMutationResolver';
import scannedFoodQueryResolver from './scannedFood/scannedFoodQueryResolver';
import scannedFoodMutationResolver from './scannedFood/scannedFoodMutationResolver';
import barcodedFoodQueryResolver from './barcodedFood/barcodedFoodQueryResolver';
import barcodedFoodMutationResolver from './barcodedFood/barcodedFoodMutationResolver';
import registeredActivityQueryResolver from './registeredActivity/registeredActivityQueryResolver';
import registeredActivityMutationResolver from './registeredActivity/registeredActivityMutationResolver';
import homeStatisticQueryResolver from './homeStatistic/homeStatisticQueryResolver';
import weightDynamicQueryResolver from './weightDynamic/weightDynamicQueryResolver';
import weightDynamicMutationResolver from './weightDynamic/weightDynamicMutationResolver';
import waterTrackerSettingsQueryResolver from './waterTracker/waterTrackerSettings/waterTrackerSettingsQueryResolver';
import waterTrackerSettingsMutationResolver from './waterTracker/waterTrackerSettings/waterTrackerSettingsMutationResolver';
import waterTrackerRecordQueryResolver from './waterTracker/waterTrackerRecord/waterTrackerRecordQueryResolver';
import waterTrackerRecordMutationResolver from './waterTracker/waterTrackerRecord/waterTrackerRecordMutationResolver';
import notificationsQueryResolver from './notifications/notificationsQueryResolver';
import notificationsMutationResolver from './notifications/notificationsMutationResolver';
import affiliateMutationResolver from './affiliates/affiliateMutationResolver';
import coachChatsQueryResolver from './coach/coachChats/coachChatsQueryResolver';
import chatMessagesQueryResolver from './coach/chatMessages/chatMessagesQueryResolver';
import chatMessagesMutationResolver from './coach/chatMessages/chatMessagesMutationResolver';
import onboardingCompletionQueryResolver from './onboardingCompletion/onboardingCompletionQueryResolver';
import onboardingCompletionMutationResolver from './onboardingCompletion/onboardingCompletionMutationResolver';

export const resolversArray = {
    Query: {
        ...userQueryResolver.Query,
        ...dailyRecommendationsQueryResolver.Query,
        ...userInfoQueryResolver.Query,
        ...scannedFoodQueryResolver.Query,
        ...barcodedFoodQueryResolver.Query,
        ...registeredActivityQueryResolver.Query,
        ...homeStatisticQueryResolver.Query,
        ...weightDynamicQueryResolver.Query,
        ...waterTrackerSettingsQueryResolver.Query,
        ...waterTrackerRecordQueryResolver.Query,
        ...notificationsQueryResolver.Query,
        ...coachChatsQueryResolver.Query,
        ...chatMessagesQueryResolver.Query,
        ...onboardingCompletionQueryResolver.Query
    },
    Mutation: {
        ...userMutationResolver.Mutation,
        ...dailyRecommendationsMutationResolver.Mutation,
        ...userInfoMutationResolver.Mutation,
        ...scannedFoodMutationResolver.Mutation,
        ...barcodedFoodMutationResolver.Mutation,
        ...registeredActivityMutationResolver.Mutation,
        ...weightDynamicMutationResolver.Mutation,
        ...waterTrackerSettingsMutationResolver.Mutation,
        ...waterTrackerRecordMutationResolver.Mutation,
        ...notificationsMutationResolver.Mutation,
        ...affiliateMutationResolver.Mutation,
        ...chatMessagesMutationResolver.Mutation,
        ...onboardingCompletionMutationResolver.Mutation
    },
};

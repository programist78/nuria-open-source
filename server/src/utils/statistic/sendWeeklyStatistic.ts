import { config } from '../../constants/config/env';
import { elevateError } from '../../errors/elevateError';
import { FirstUsedFeature } from '../../generated/graphql';
import { TgApi } from '../../managers/tg/TgApi';
import { userService } from '../../services';
import dailyLimitationsService from '../../services/DailyLimitationsService';
import subscriptionService from '../../services/SubscriptionService';
import emailMarketingStatService from '../../services/EmailMarketingStatService';
import scannedFoodService from '../../services/ScannedFoodService';
import barcodedFoodService from '../../services/BarcodedFoodService';
import onboardingCompletionService from '../../services/OnboardingCompletionService';
import {
    formatRegistrationSourceStats,
    getRegistrationSourceStats,
} from './registrationSourceStats';

export const sendWeeklyStatistic = async () => {
    try {
        // === Conversion ===
        const newUsers7Days = await userService.getNewUsersNDaysAgo(7);
        const registrationSourceStats = await getRegistrationSourceStats(
            newUsers7Days.map((user) => user._id),
            newUsers7Days.length
        );
        const registrationSourceText =
            formatRegistrationSourceStats(registrationSourceStats);
        const createdTrials =
            await subscriptionService.getNumberSubscriptionsNDaysAgo(7);

        // === Activation (only users with subscription) ===
        const newUserIds = newUsers7Days.map((u) => u._id.toString());
        const userIdsWithSubscription =
            await subscriptionService.getUserIdsWithSubscription(newUserIds);

        const newUsersWithSubscription = newUsers7Days.filter((u) =>
            userIdsWithSubscription.includes(u._id.toString())
        );
        const totalWithSubscription = newUsersWithSubscription.length;

        const activatedWithCalories = newUsersWithSubscription.filter(
            (u) =>
                u.firstUsedFeatureInfo?.feature ===
                FirstUsedFeature.CaloriesTracking
        ).length;
        const activatedWithFoodHelper = newUsersWithSubscription.filter(
            (u) =>
                u.firstUsedFeatureInfo?.feature ===
                FirstUsedFeature.FoodHelper
        ).length;
        const notActivated = newUsersWithSubscription.filter(
            (u) => !u.firstUsedFeatureInfo?.feature
        ).length;

        const activationCaloriesRate =
            totalWithSubscription > 0
                ? (activatedWithCalories / totalWithSubscription) * 100
                : 0;
        const activationFoodHelperRate =
            totalWithSubscription > 0
                ? (activatedWithFoodHelper / totalWithSubscription) * 100
                : 0;
        const notActivatedRate =
            totalWithSubscription > 0
                ? (notActivated / totalWithSubscription) * 100
                : 0;

        // === Adoption (Unique Users per feature) ===
        const caloriesTrackingUsersCount =
            await dailyLimitationsService.getUniqueUsersLimitationsInLastNDays(
                7,
                'usedScanner'
            );
        const foodHelperUsersCount =
            await dailyLimitationsService.getUniqueUsersLimitationsInLastNDays(
                7,
                'usedChatMessage'
            );

        // === WAU ===
        const wau =
            await dailyLimitationsService.getUniqueUsersLimitationsInLastNDays(
                7
            );

        // === Retention ===
        // D-N: cohort = users registered between (N+7) and N days ago,
        // check if they had activity on day N after their registration
        const retentionDays = [1, 7, 14, 30];
        const retentionResults: Record<
            string,
            { rate: number; retained: number; cohortSize: number }
        > = {};

        for (const day of retentionDays) {
            const cohort =
                await userService.getUsersRegisteredBetweenDaysAgo(
                    day + 7,
                    day
                );

            // Filter only users with subscription
            const cohortIds = cohort.map((u) => u._id.toString());
            const cohortIdsWithSub =
                await subscriptionService.getUserIdsWithSubscription(cohortIds);
            const cohortWithSub = cohort.filter((u) =>
                cohortIdsWithSub.includes(u._id.toString())
            );

            const cohortData = cohortWithSub.map((u) => ({
                userId: u._id.toString(),
                registeredAt: u.createdAt,
            }));

            const retainedCount =
                await dailyLimitationsService.getDayNRetentionCount(
                    cohortData,
                    day
                );

            retentionResults[`D${day}`] = {
                rate:
                    cohortWithSub.length > 0
                        ? (retainedCount / cohortWithSub.length) * 100
                        : 0,
                retained: retainedCount,
                cohortSize: cohortWithSub.length,
            };
        }

        // === Email Marketing Stats ===
        const emailStats =
            await emailMarketingStatService.getEmailMarketingStats(7);

        // === Reviews Stats ===
        const scannedFoodReviewsStats =
            await scannedFoodService.getReviewsStatsLastNDays(7);
        const barcodedFoodReviewsStats =
            await barcodedFoodService.getReviewsStatsLastNDays(7);
        const onboardingCompletionStats =
            await onboardingCompletionService.getWeeklyCompletionStats(7);
        const topDropOffStepsText =
            onboardingCompletionStats.topDropOffSteps.length > 0
                ? onboardingCompletionStats.topDropOffSteps
                      .map(
                          ({ step, usersCount, percentOfStarted }) =>
                              `Step ${step} - ${usersCount} users (${percentOfStarted.toFixed(1)}%)`
                      )
                      .join('\n')
                : 'No drop-off data';

        const message = `
📊 Weekly Statistics (last 7 days)

Conversion:
Registrations - ${newUsers7Days.length}
By source:
${registrationSourceText}
Created Trials - ${createdTrials}

Activation (New Trial Users, ${totalWithSubscription} total):
Calories Tracking - ${activationCaloriesRate.toFixed(1)}% (${activatedWithCalories}/${totalWithSubscription})
Food Helper - ${activationFoodHelperRate.toFixed(1)}% (${activatedWithFoodHelper}/${totalWithSubscription})
Not Activated - ${notActivatedRate.toFixed(1)}% (${notActivated}/${totalWithSubscription})

Adoption (Unique Users):
Calories Tracking - ${caloriesTrackingUsersCount}
Food Helper - ${foodHelperUsersCount}

Active Users:
WAU - ${wau}

Retention:
D1 - ${retentionResults.D1.rate.toFixed(1)}% (${retentionResults.D1.retained}/${retentionResults.D1.cohortSize})
D7 - ${retentionResults.D7.rate.toFixed(1)}% (${retentionResults.D7.retained}/${retentionResults.D7.cohortSize})
D14 - ${retentionResults.D14.rate.toFixed(1)}% (${retentionResults.D14.retained}/${retentionResults.D14.cohortSize})
D30 - ${retentionResults.D30.rate.toFixed(1)}% (${retentionResults.D30.retained}/${retentionResults.D30.cohortSize})

Email Marketing:
Emails Sent - ${emailStats.totalEmailsSent}
Unique Users Reached - ${emailStats.uniqueUsersReached}
Conversions - ${emailStats.totalConversions}

Onboarding:
Started - ${onboardingCompletionStats.startedCount}
Completed - ${onboardingCompletionStats.completedCount}
Completion rate - ${onboardingCompletionStats.completionRate.toFixed(1)}%
Top drop-off steps:
${topDropOffStepsText}

Reviews:
Scanned Food - ${scannedFoodReviewsStats.totalReviews} reviews (avg: ${scannedFoodReviewsStats.averageStars}⭐)
Barcoded Food - ${barcodedFoodReviewsStats.totalReviews} reviews (avg: ${barcodedFoodReviewsStats.averageStars}⭐)
        `.trim();

        TgApi.sendMessage(Number(config.TG_STATISTICS.CHAT_ID), message);
    } catch (error) {
        elevateError(error);
    }
};

import { authService, userService } from '../../services';
import { elevateError } from '../../errors/elevateError';
import { Context } from '../../types';
import { withAuth } from '../../decorators/checkAuth';
import dailyRecommendationsService from '../../services/DailyRecommendationsService';
import userInfoService from '../../services/UserInfoService';
import {
    Gender,
    GetAppropriateDailyRecommendationsInput,
    GetNewCaloriesRecommendationsInput,
} from '../../generated/graphql';
import { getAppropriateDailyRecommendations } from '../../utils';

const dailyRecommendationsQueryResolver = {
    Query: {
        getAppropriateDailyRecommendations: async (
            _: never,
            { input }: { input: GetAppropriateDailyRecommendationsInput }
        ) => {
            try {
                return await getAppropriateDailyRecommendations(
                    input
                );
            } catch (err) {
                elevateError(err);
            }
        },

        getDailyRecommendations: withAuth(
            async (_: never, __: unknown, context: Context) => {
                try {
                    return await dailyRecommendationsService.getDailyRecommendations(
                        context.userId
                    );
                } catch (err) {
                    elevateError(err);
                }
            }
        ),

        getNewCaloriesRecommendations: withAuth(
            async (
                _: never,
                {
                    input,
                }: { input: GetNewCaloriesRecommendationsInput },
                context: Context
            ) => {
                try {
                    const { previousWeight, currentWeight } = input;

                    if (previousWeight <= 0 || currentWeight <= 0) {
                        throw new Error('Weights must be greater than 0');
                    }

                    const dailyRecommendations =
                        await dailyRecommendationsService.getDailyRecommendations(
                            context.userId
                        );
                    const userInfo = await userInfoService.getUserInfoWithCheck(
                        context.userId
                    );
                    const previousCalories = dailyRecommendations.calories;
                    const minAllowedCalories =
                        userInfo.gender === Gender.Female ? 1200 : 1500;

                    const recalculatedCalories = Math.round(
                        previousCalories * (currentWeight / previousWeight)
                    );
                    const newCalories = Math.max(
                        minAllowedCalories,
                        recalculatedCalories
                    );

                    return {
                        previousCalories: Math.round(previousCalories * 10) / 10,
                        newCalories,
                    };
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
    },
};

export default dailyRecommendationsQueryResolver;

import { elevateError } from '../../errors/elevateError';
import { Context } from '../../types';
import { withAuth } from '../../decorators/checkAuth';
import { ChangeDailyRecommendationsInput, SaveDailyRecommendationsInput } from '../../generated/graphql';
import dailyRecommendationsService from '../../services/DailyRecommendationsService';

const dailyRecommendationsMutationResolver = {
    Mutation: {
        saveDailyRecommendations: withAuth(
            async (
                _: unknown,
                { input }: { input: SaveDailyRecommendationsInput },
                context: Context
            ) => {
                try {
                    await dailyRecommendationsService.saveDailyRecommendations(
                        input,
                        context.userId
                    );
                    return true;
                } catch (err) {
                    elevateError(err);
                }
            }
        ),

        changeDailyRecommendations: withAuth(
            async (
                _: unknown,
                { input }: { input: ChangeDailyRecommendationsInput },
                context: Context
            ) => {
                try {
                    await dailyRecommendationsService.changeDailyRecommendations(input, context.userId);
                    return true;
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
    },
};

export default dailyRecommendationsMutationResolver;

import { elevateError } from '../../errors/elevateError';
import { Context } from '../../types';
import { withAuth } from '../../decorators/checkAuth';
import { AddScannedFoodReviewInput, ChangeScannedFoodInput } from '../../generated/graphql';
import scannedFoodService from '../../services/ScannedFoodService';

const scannedFoodMutationResolver = {
    Mutation: {
        changeScannedFood: withAuth(
            async (
                _: unknown,
                { input }: { input: ChangeScannedFoodInput },
                context: Context
            ) => {
                try {
                    await scannedFoodService.changeScannedFood(
                        input,
                        context.userId
                    );
                    return true;
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
        deleteScannedFood: withAuth(
            async (
                _: unknown,
                { scannedFoodId }: { scannedFoodId: string },
                context: Context
            ) => {
                try {
                    await scannedFoodService.deleteScannedFood(
                        scannedFoodId,
                        context.userId
                    );
                    return true;
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
        addScannedFoodReview: withAuth(
            async (
                _: unknown,
                { input }: { input: AddScannedFoodReviewInput },
                context: Context
            ) => {
                try {
                    await scannedFoodService.addScannedFoodReview(
                        input,
                        context.userId
                    );
                    return true;
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
    },
};

export default scannedFoodMutationResolver;

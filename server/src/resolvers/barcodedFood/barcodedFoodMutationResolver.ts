import { elevateError } from '../../errors/elevateError';
import { Context } from '../../types';
import { withAuth } from '../../decorators/checkAuth';
import { AddBarcodedFoodReviewInput, ChangeBarcodedFoodInput } from '../../generated/graphql';
import barcodedFoodService from '../../services/BarcodedFoodService';

const barcodedFoodMutationResolver = {
    Mutation: {
        changeBarcodedFood: withAuth(
            async (
                _: unknown,
                { input }: { input: ChangeBarcodedFoodInput },
                context: Context
            ) => {
                try {
                    await barcodedFoodService.changeBarcodedFood(
                        input,
                        context.userId
                    );
                    return true;
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
        deleteBarcodedFood: withAuth(
            async (
                _: unknown,
                { barcodedFoodId }: { barcodedFoodId: string },
                context: Context
            ) => {
                try {
                    await barcodedFoodService.deleteBarcodedFood(
                        barcodedFoodId,
                        context.userId
                    );
                    return true;
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
        addBarcodedFoodReview: withAuth(
            async (
                _: unknown,
                { input }: { input: AddBarcodedFoodReviewInput },
                context: Context
            ) => {
                try {
                    await barcodedFoodService.addBarcodedFoodReview(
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

export default barcodedFoodMutationResolver;
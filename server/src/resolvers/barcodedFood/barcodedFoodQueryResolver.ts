import { elevateError } from '../../errors/elevateError';
import { Context } from '../../types';
import { withAuth } from '../../decorators/checkAuth';
import barcodedFoodService from '../../services/BarcodedFoodService';

const barcodedFoodQueryResolver = {
    Query: {
        getBarcodedFood: withAuth(
            async (
                _: never,
                { barcodedFoodId }: { barcodedFoodId: string },
                context: Context
            ) => {
                try {
                    return await barcodedFoodService.getBarcodedFood(
                        barcodedFoodId,
                        context.userId
                    );
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
    },
};

export default barcodedFoodQueryResolver;


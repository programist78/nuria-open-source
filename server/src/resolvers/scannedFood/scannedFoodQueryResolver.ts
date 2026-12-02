import { elevateError } from '../../errors/elevateError';
import { Context } from '../../types';
import { withAuth } from '../../decorators/checkAuth';
import scannedFoodService from '../../services/ScannedFoodService';

const scannedFoodQueryResolver = {
    Query: {
        getScannedFood: withAuth(
            async (
                _: never,
                { scannedFoodId }: { scannedFoodId: string },
                context: Context
            ) => {
                try {
                    return await scannedFoodService.getScannedFood(
                        scannedFoodId,
                        context.userId
                    );
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
    },
};

export default scannedFoodQueryResolver;

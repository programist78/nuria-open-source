import { elevateError } from '../../errors/elevateError';
import { Context } from '../../types';
import { withAuth } from '../../decorators/checkAuth';
import weightDynamicService from '../../services/WeightDynamicService';

const weightDynamicQueryResolver = {
    Query: {
        getWeightDynamic: withAuth(
            async (_: never, __: unknown, context: Context) => {
                try {
                    return await weightDynamicService.getWeightDynamic(
                        context.userId
                    );
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
    },
};

export default weightDynamicQueryResolver;


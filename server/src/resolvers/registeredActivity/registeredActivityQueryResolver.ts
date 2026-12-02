import { elevateError } from '../../errors/elevateError';
import { Context } from '../../types';
import { withAuth } from '../../decorators/checkAuth';
import registeredActivityService from '../../services/RegisteredActivityService';

const registeredActivityQueryResolver = {
    Query: {
        getRegisteredActivity: withAuth(
            async (
                _: never,
                { registeredActivityId }: { registeredActivityId: string },
                context: Context
            ) => {
                try {
                    return await registeredActivityService.getRegisteredActivity(
                        registeredActivityId,
                        context.userId
                    );
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
    },
};

export default registeredActivityQueryResolver;

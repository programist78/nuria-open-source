import { elevateError } from '../../errors/elevateError';
import { Context } from '../../types';
import { withAuth } from '../../decorators/checkAuth';
import {
    ChangeRegisteredActivityInput,
    CreateRegisteredActivityInput,
} from '../../generated/graphql';
import registeredActivityService from '../../services/RegisteredActivityService';

const registeredActivityMutationResolver = {
    Mutation: {
        createRegisteredActivity: withAuth(
            async (
                _: unknown,
                { input }: { input: CreateRegisteredActivityInput },
                context: Context
            ) => {
                try {
                    return await registeredActivityService.createRegisteredActivity(
                        input,
                        context.userId
                    );
                } catch (err) {
                    elevateError(err);
                }
            }
        ),

        changeRegisteredActivity: withAuth(
            async (
                _: unknown,
                { input }: { input: ChangeRegisteredActivityInput },
                context: Context
            ) => {
                try {
                    await registeredActivityService.changeRegisteredActivity(
                        input,
                        context.userId
                    );

                    return true;
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
        
        deleteRegisteredActivity: withAuth(
            async (
                _: unknown,
                { registeredActivityId }: { registeredActivityId: string },
                context: Context
            ) => {
                try {
                    await registeredActivityService.deleteRegisteredActivity(
                        registeredActivityId,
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

export default registeredActivityMutationResolver;

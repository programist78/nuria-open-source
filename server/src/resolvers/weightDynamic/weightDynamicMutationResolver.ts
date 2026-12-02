import { elevateError } from '../../errors/elevateError';
import { Context } from '../../types';
import { withAuth } from '../../decorators/checkAuth';
import { AddWeightUpdateInput } from '../../generated/graphql';
import weightDynamicService from '../../services/WeightDynamicService';
import userInfoService from '../../services/UserInfoService';

const weightDynamicMutationResolver = {
    Mutation: {
        addWeightUpdate: withAuth(
            async (
                _: unknown,
                { input }: { input: AddWeightUpdateInput },
                context: Context
            ) => {
                try {
                    await weightDynamicService.addWeightUpdate(
                        input,
                        context.userId
                    );
                    await userInfoService.changeUserInfo(
                        {
                            weightInKg: input.weightKg,
                        },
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

export default weightDynamicMutationResolver;

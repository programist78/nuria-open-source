import { elevateError } from '../../errors/elevateError';
import { Context } from '../../types';
import {
    ChangeOnboardingCompletionInput
} from '../../generated/graphql';
import onboardingCompletionService from '../../services/OnboardingCompletionService';

const onboardingCompletionMutationResolver = {
    Mutation: {
        changeOnboardingCompletion:
            async (
                _: unknown,
                { input }: { input: ChangeOnboardingCompletionInput },
                context: Context
            ) => {
                try {
                    return await onboardingCompletionService.changeOnboardingCompletion(input.uniqueId, input.step);
                } catch (err) {
                    elevateError(err);
                }
            }
    },
};

export default onboardingCompletionMutationResolver;

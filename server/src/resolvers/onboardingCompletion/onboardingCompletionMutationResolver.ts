import { elevateError } from '../../errors/elevateError';
import {
    ChangeOnboardingCompletionInput
} from '../../generated/graphql';
import onboardingCompletionService from '../../services/OnboardingCompletionService';

const onboardingCompletionMutationResolver = {
    Mutation: {
        changeOnboardingCompletion:
            async (
                _: unknown,
                { input }: { input: ChangeOnboardingCompletionInput }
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

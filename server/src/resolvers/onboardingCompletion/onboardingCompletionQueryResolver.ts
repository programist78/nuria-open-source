import { elevateError } from '../../errors/elevateError';
import onboardingCompletionService from '../../services/OnboardingCompletionService';

const onboardingCompletionQueryResolver = {
    Query: {
        getOnboardingCompletion:
            async (_: never, __: unknown) => {
                try {
                    return await onboardingCompletionService.createOnboardingCompletion()
                } catch (err) {
                    elevateError(err);
                }
            }
    },
};

export default onboardingCompletionQueryResolver;

import { withAuth } from '../../../decorators/checkAuth';
import { elevateError } from '../../../errors/elevateError';
import { ChangeWaterTrackerSettingsInput } from '../../../generated/graphql';
import { Context } from '../../../types';
import waterTrackerSettingsService from '../../../services/waterTracker/WaterTrackerSettingsService';

const waterTrackerSettingsMutationResolver = {
    Mutation: {
        changeWaterTrackerSettings: withAuth(
            async (
                _: unknown,
                { input }: { input: ChangeWaterTrackerSettingsInput },
                context: Context
            ) => {
                try {
                    await waterTrackerSettingsService.changeWaterTrackerSettings(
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

export default waterTrackerSettingsMutationResolver;

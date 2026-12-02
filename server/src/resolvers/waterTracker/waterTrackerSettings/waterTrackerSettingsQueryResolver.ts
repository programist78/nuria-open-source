import { elevateError } from '../../../errors/elevateError';
import { Context } from '../../../types';
import { withAuth } from '../../../decorators/checkAuth';
import waterTrackerSettingsService from '../../../services/waterTracker/WaterTrackerSettingsService';

const waterTrackerSettingsQueryResolver = {
    Query: {
        getWaterTrackerSettings: withAuth(
            async (_: never, __: unknown, context: Context) => {
                try {
                    return await waterTrackerSettingsService.getWaterTrackerSettings(
                        context.userId
                    );
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
    },
};

export default waterTrackerSettingsQueryResolver;

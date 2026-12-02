import { elevateError } from '../../../errors/elevateError';
import { Context } from '../../../types';
import { withAuth } from '../../../decorators/checkAuth';
import waterTrackerRecordService from '../../../services/waterTracker/WaterTrackerRecordService';
import { GetTodayWaterTrackerRecordInput } from '../../../generated/graphql';

const waterTrackerRecordQueryResolver = {
    Query: {
        getTodayWaterTrackerRecord: withAuth(
            async (_: never, { input }: { input: GetTodayWaterTrackerRecordInput }, context: Context) => {
                try {
                    return await waterTrackerRecordService.getTodayWaterTrackerRecord(
                        input,
                        context.userId
                    );
                } catch (err) {
                    elevateError(err);
                }
            }
        ),
    },
};

export default waterTrackerRecordQueryResolver;

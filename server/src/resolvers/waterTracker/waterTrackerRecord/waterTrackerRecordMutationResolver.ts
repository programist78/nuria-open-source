import { withAuth } from '../../../decorators/checkAuth';
import { elevateError } from '../../../errors/elevateError';
import { ChangeWaterTrackerRecordInput } from '../../../generated/graphql';
import { Context } from '../../../types';
import waterTrackerRecordService from '../../../services/waterTracker/WaterTrackerRecordService';

const waterTrackerRecordMutationResolver = {
    Mutation: {
        changeWaterTrackerRecord: withAuth(
            async (
                _: unknown,
                { input }: { input: ChangeWaterTrackerRecordInput },
                context: Context
            ) => {
                try {
                    await waterTrackerRecordService.changeWaterTrackerRecord(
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

export default waterTrackerRecordMutationResolver;

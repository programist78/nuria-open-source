import { elevateError } from '../../errors/elevateError';
import { Context } from '../../types';
import { withAuth } from '../../decorators/checkAuth';
import homeStatisticService from '../../services/HomeStatisticService';
import {
    GetHomeStatisticByDayInput,
    GetStatisticsByDateRangeInput,
} from '../../generated/graphql';

const homeStatisticQueryResolver = {
    Query: {
        getHomeStatisticByDay: withAuth(
            async (
                _: never,
                { input }: { input: GetHomeStatisticByDayInput },
                context: Context
            ) => {
                try {
                    return await homeStatisticService.getHomeStatisticByDay(
                        input,
                        context.userId
                    );
                } catch (err) {
                    elevateError(err);
                }
            }
        ),

        getStatisticsByDateRange: withAuth(
            async (
                _: never,
                { input }: { input: GetStatisticsByDateRangeInput },
                context: Context
            ) => {
                try {
                    return await homeStatisticService.getStatisticsByDateRange(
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

export default homeStatisticQueryResolver;

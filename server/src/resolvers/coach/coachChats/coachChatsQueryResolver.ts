import { withAuth } from '../../../decorators/checkAuth';
import { elevateError } from '../../../errors/elevateError';
import {
    GetOneCoachChatInput,
    OffsetLimitInput,
} from '../../../generated/graphql';
import coachChatService from '../../../services/coach/CoachChatService';
import { Context } from '../../../types';

const coachChatsQueryResolver = {
    Query: {
        getOneCoachChat: withAuth(
            async (
                _: never,
                { input }: { input: GetOneCoachChatInput },
                context: Context
            ) => {
                try {
                    return await coachChatService.getOneCoachChat(
                        input.id,
                        context.userId
                    );
                } catch (err) {
                    elevateError(err);
                }
            }
        ),

        getCoachChats: withAuth(
            async (
                _: never,
                { input }: { input: OffsetLimitInput },
                context: Context
            ) => {
                try {
                    return await coachChatService.getCoachChats(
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

export default coachChatsQueryResolver;

import { withAuth } from '../../../decorators/checkAuth';
import { elevateError } from '../../../errors/elevateError';
import { GetChatMessagesInput } from '../../../generated/graphql';
import chatMessageService from '../../../services/coach/ChatMessageService';
import { Context } from '../../../types';

const chatMessagesQueryResolver = {
    Query: {
        getChatMessages: withAuth(
            async (
                _: never,
                { input }: { input: GetChatMessagesInput },
                context: Context
            ) => {
                try {
                    return await chatMessageService.getChatMessages(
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

export default chatMessagesQueryResolver;

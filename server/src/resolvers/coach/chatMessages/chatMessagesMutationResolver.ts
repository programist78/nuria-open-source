import { prompts } from '../../../constants/aIntelligence/prompts';
import { withAuth } from '../../../decorators/checkAuth';
import { elevateError } from '../../../errors/elevateError';
import { CreateChatMessageInput, FirstUsedFeature } from '../../../generated/graphql';
import { userService } from '../../../services';
import chatMessageService from '../../../services/coach/ChatMessageService';
import coachChatService from '../../../services/coach/CoachChatService';
import dailyLimitationsService from '../../../services/DailyLimitationsService';
import { Context } from '../../../types';
import { toChatTitle } from '../../../utils/coach/coachChat/toChatTitle';

const chatMessagesMutationResolver = {
    Mutation: {
        createChatMessage: withAuth(
            async (
                _: unknown,
                { input }: { input: CreateChatMessageInput },
                context: Context
            ) => {
                try {
                    if (!input.fileUrl && !input.imageUrls && !input.text) {
                        throw new Error(
                            'Please send a message or fileUrl or imageUrls'
                        );
                    }

                    if (!input.chatId) {
                        const chat = await coachChatService.createCoachChat({
                            userId: context.userId,
                            title: toChatTitle(input.feature),
                            createdAt: input.createdAt,
                        });
                        input.chatId = chat._id.toString();
                    }

                    await chatMessageService.createUserChatMessage(
                        input,
                        context.userId
                    );

                    await dailyLimitationsService.incrementDailyLimitations(
                        context.userId,
                        'usedChatMessage'
                    );

                    await userService.setFirstUsedFeature(context.userId, FirstUsedFeature.FoodHelper);

                    return await chatMessageService.createCoachChatMessage(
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

export default chatMessagesMutationResolver;

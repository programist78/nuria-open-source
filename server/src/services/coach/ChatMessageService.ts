import { prompts } from '../../constants/aIntelligence/prompts';
import {
    ChatMessageFeature,
    ChatMessageFrom,
    CreateChatMessageInput,
    GetChatMessagesInput,
    GetChatMessagesResponse,
} from '../../generated/graphql';
import ChatMessageModel from '../../models/coach/ChatMessageModel';
import { IChatMessage } from '../../types/coach/IChatMessage';
import { toChatMessagesDto } from '../../utils/coach/chatMessage/toChatMessagesDto';
import userInfoService from '../UserInfoService';
import chatGPTService from '../ai/ChatGPTService';

// Constants for chat history context
const MAX_CONTEXT_MESSAGES = 12;
const AI_MODEL = 'gpt-6.1-sol';
const MAX_TOKENS = 4000;

interface CoachMessageResponse {
    message: string;
}

class ChatMessageService {
    private model: typeof ChatMessageModel = ChatMessageModel;

    async getChatMessages(
        input: GetChatMessagesInput,
        userId: string
    ): Promise<GetChatMessagesResponse> {
        try {
            const LIMIT = input.limit + 1;
            const chatMessages = await this.model
                .find({ chatId: input.chatId, userId })
                .sort({ createdAt: -1 })
                .skip(input.offset)
                .limit(LIMIT);
            const hasMore = chatMessages.length === LIMIT;

            const chatMessagesForResponse = chatMessages.slice(0, input.limit);
            const nextOffset = hasMore
                ? input.offset + chatMessagesForResponse.length
                : undefined;

            return {
                messages: toChatMessagesDto(chatMessagesForResponse),
                nextOffset,
                hasMore,
            };
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async createUserChatMessage(input: CreateChatMessageInput, userId: string) {
        try {
            const chatMessage = await this.model.create({
                ...input,
                userId,
                from: ChatMessageFrom.User,
            });
            return chatMessage;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async createChatMessage(input: CreateChatMessageInput, userId: string) {
        try {
            const chatMessage = await this.model.create({ ...input, userId });
            return chatMessage;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    /**
     * Creates a coach chat message using AI.
     *
     * Flow:
     * 1. Get user profile for personalization
     * 2. Retrieve recent conversation history for context
     * 3. Build the prompt with feature-specific instructions
     * 4. Send to AI and parse response
     * 5. Save and return the coach's message
     */
    async createCoachChatMessage(
        input: CreateChatMessageInput,
        userId: string
    ): Promise<IChatMessage> {
        try {
            const userInfo = await userInfoService.getUserInfoWithCheck(userId);

            const previousMessages = await this.getLastMessages(
                input.chatId!,
                userId
            );

            const systemPrompt = prompts.createCoachChatMessage(
                input,
                userInfo
            );

            const gptPreviousMessages = previousMessages
                .filter((message) => message.text)
                .map((message) => {
                    const isUserMessage = message.from === ChatMessageFrom.User;
                    return {
                        role: isUserMessage ? 'user' : 'assistant',
                        type: 'message',
                        content: [
                            {
                                type: isUserMessage
                                    ? 'input_text'
                                    : 'output_text',
                                text: message.text,
                            },
                        ],
                    };
                });

            const useHighReasoning =
                input.feature !== ChatMessageFeature.CreateMealPlan &&
                (input.feature === ChatMessageFeature.ChooseBestProducts ||
                    input.feature === ChatMessageFeature.ScanFoodToxicity ||
                    (input.imageUrls?.length ?? 0) > 1 ||
                    Boolean(input.fileUrl));

            const response = await chatGPTService.chatGPTRequest5Models(
                systemPrompt,
                AI_MODEL,
                useHighReasoning ? 'high' : 'medium',
                input.imageUrls || undefined,
                input.fileUrl || undefined,
                gptPreviousMessages,
                'low'
            );

            // 6. Save coach message to database
            const coachMessage = await this.model.create({
                chatId: input.chatId,
                userId,
                from: ChatMessageFrom.Coach,
                text: response.message,
                feature: input.feature,
                createdAt: new Date(),
            });

            return coachMessage;
        } catch (error) {
            console.error('Error creating coach chat message:', error);
            throw error;
        }
    }

    /**
     * Retrieves recent messages from the conversation for context.
     * Returns formatted conversation history.
     */
    private async getLastMessages(
        chatId: string,
        userId: string
    ): Promise<IChatMessage[]> {
        try {
            const recentMessages = await this.model
                .find({ chatId, userId })
                .sort({ createdAt: -1 })
                .limit(MAX_CONTEXT_MESSAGES);

            if (recentMessages.length === 0) {
                return [];
            }

            // Reverse to get chronological order
            return recentMessages.reverse();
        } catch (error) {
            console.error('Error fetching conversation context:', error);
            throw error;
        }
    }
}

const chatMessageService = new ChatMessageService();
export default chatMessageService;

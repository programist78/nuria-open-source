import {
    CoachChat,
    GetCoachChatsResponse,
    OffsetLimitInput,
} from '../../generated/graphql';
import CoachChatModel from '../../models/coach/CoachChatModel';
import { ICoachChat } from '../../types/coach/ICoachChat';
import { toCoachChatsDto } from '../../utils/coach/coachChat/toCoachChatsDto';

class CoachChatService {
    private model: typeof CoachChatModel = CoachChatModel;

    async getOneCoachChat(id: string, userId: string) {
        try {
            const coachChat = await this.model.findOne({ _id: id, userId });
            if (!coachChat) {
                throw new Error(
                    'Sorry, this chat not found, please contact support'
                );
            }
            return coachChat;
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async getCoachChats(
        input: OffsetLimitInput,
        userId: string
    ): Promise<GetCoachChatsResponse> {
        try {
            const LIMIT = input.limit + 1;
            const coachChats = await this.model
                .find({ userId })
                .sort({ createdAt: -1 })
                .skip(input.offset)
                .limit(LIMIT);
            const hasMore = coachChats.length === LIMIT;

            const coachChatsForResponse = coachChats.slice(0, input.limit);
            const nextOffset = hasMore
                ? input.offset + coachChatsForResponse.length
                : undefined;
            return {
                chats: toCoachChatsDto(coachChatsForResponse),
                nextOffset,
                hasMore,
            };
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async createCoachChat(input: Partial<CoachChat>) {
        try {
            return await this.model.create(input);
        } catch (error) {
            console.error(error);
            throw error;
        }
    }
}
const coachChatService = new CoachChatService();
export default coachChatService;

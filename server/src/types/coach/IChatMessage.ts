import { Document, Types } from 'mongoose';
import { ChatMessage as GraphQLChatMessage } from '../../generated/graphql';

export interface IChatMessage
    extends Document,
        Omit<GraphQLChatMessage, 'id' | 'userId' | 'chatId'> {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    chatId: Types.ObjectId;
}

import { Document, Types } from 'mongoose';
import { CoachChat as GraphQLCoachChat } from '../../generated/graphql';

export interface ICoachChat
    extends Document,
        Omit<GraphQLCoachChat, 'id' | 'userId'> {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
}

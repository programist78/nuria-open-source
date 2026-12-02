import { Document, Types } from 'mongoose';
import { DailyRecommendations as GraphQLDailyRecommendations } from '../generated/graphql';

export interface IDailyRecommendations
    extends Document,
        Omit<GraphQLDailyRecommendations, 'id' | 'userId'> {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
}

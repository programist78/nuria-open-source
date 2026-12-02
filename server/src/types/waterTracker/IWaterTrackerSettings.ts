import { Document, Types } from 'mongoose';
import { WaterTrackerSettings as GraphQLWaterTrackerSettings } from '../../generated/graphql';

export interface IWaterTrackerSettings
    extends Document,
        Omit<GraphQLWaterTrackerSettings, 'id' | 'userId'> {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
}

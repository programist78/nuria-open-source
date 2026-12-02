import { Document, Types } from 'mongoose';
import { WaterTrackerRecord as GraphQLWaterTrackerRecord } from '../../generated/graphql';

export interface IWaterTrackerRecord
    extends Document,
        Omit<GraphQLWaterTrackerRecord, 'id' | 'userId'> {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
}

import { Document, Types } from 'mongoose';
import { RegisteredActivity as GraphQLRegisteredActivity } from '../generated/graphql';

export interface IRegisteredActivity
    extends Document,
        Omit<GraphQLRegisteredActivity, 'id' | 'userId'> {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
}


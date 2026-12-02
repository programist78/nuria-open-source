import { Document, Types } from 'mongoose';
import { ScannedFood as GraphQLScannedFood } from '../generated/graphql';

export interface IScannedFood
    extends Document,
        Omit<GraphQLScannedFood, 'id' | 'userId'> {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
}


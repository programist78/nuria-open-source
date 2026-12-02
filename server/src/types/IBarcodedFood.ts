import { Document, Types } from 'mongoose';
import { BarcodedFood as GraphQLBarcodedFood } from '../generated/graphql';

export interface IBarcodedFood
    extends Document,
        Omit<GraphQLBarcodedFood, 'id' | 'userId'> {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
}


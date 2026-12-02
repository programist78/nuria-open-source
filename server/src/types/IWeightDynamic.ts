import { Document, Types } from 'mongoose';
import { WeightDynamic as GraphQLWeightDynamic } from '../generated/graphql';

export interface IWeightStatistic {
    date: Date;
    weightKg: number;
}

export interface IWeightDynamic
    extends Document,
        Omit<GraphQLWeightDynamic, 'id' | 'userId' | 'weightStatistic'> {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    weightStatistic: IWeightStatistic[];
}


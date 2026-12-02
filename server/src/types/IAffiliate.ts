import { Document, Types } from 'mongoose';
import { Affiliate as GraphQLAffiliate } from '../generated/graphql';

export interface IAffiliateConversion {
    userId: Types.ObjectId;
    firstConversionDate: Date;
}

export interface IAffiliate extends Document, Omit<GraphQLAffiliate, 'id' | 'conversions'> {
    _id: Types.ObjectId;
    conversions: IAffiliateConversion[];
}


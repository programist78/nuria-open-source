import { Document, Types } from 'mongoose';
import { OnboardingCompletion as GraphQLOnboardingCompletion } from '../generated/graphql';

export interface IOnboardingCompletion extends Document, Omit<GraphQLOnboardingCompletion, 'id'> {
    _id: Types.ObjectId;
}
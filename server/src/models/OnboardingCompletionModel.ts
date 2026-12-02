import mongoose, { Schema } from 'mongoose';
import { IOnboardingCompletion } from '../types';

const onboardingCompletionSchema: Schema = new Schema<IOnboardingCompletion>(
    {
        uniqueId: {
            type: String,
            required: true,
            unique: true,
        },
        step: {
            type: Number,
            required: true,
            default: 0,
        }
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'onboardingCompletions',
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

const OnboardingCompletionModel = mongoose.model<IOnboardingCompletion, mongoose.Model<IOnboardingCompletion>>(
    'OnboardingCompletion',
    onboardingCompletionSchema
);

export default OnboardingCompletionModel;

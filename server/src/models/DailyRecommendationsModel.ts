import mongoose, { Schema } from 'mongoose';
import { IDailyRecommendations } from '../types';

const dailyRecommendationsSchema: Schema = new Schema<IDailyRecommendations>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
        },
        calories: {
            type: Number,
            required: true,
        },
        carbs: {
            type: Number,
            required: true,
        },
        protein: {
            type: Number,
            required: true,
        },
        fats: {
            type: Number,
            required: true,
        },
        fiber: {
            type: Number,
            required: true,
        },
        sugar: {
            type: Number,
            required: true,
        },
        sodium: {
            type: Number,
            required: true,
        },
        healthScore: {
            type: Number,
            required: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'dailyRecommendations',
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

const DailyRecommendationsModel = mongoose.model<IDailyRecommendations, mongoose.Model<IDailyRecommendations>>(
    'DailyRecommendations',
    dailyRecommendationsSchema
);

export default DailyRecommendationsModel;

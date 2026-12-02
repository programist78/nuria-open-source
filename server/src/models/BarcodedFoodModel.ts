import mongoose, { Schema } from 'mongoose';
import { IBarcodedFood } from '../types/IBarcodedFood';
import { Ingredient, Review, ScanningStatus } from '../generated/graphql';

const ingredientSchema: Schema = new Schema<Ingredient>(
    {
        title: {
            type: String,
            required: true,
        },
        calories: {
            type: Number,
            required: true,
        },
        portion: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: false,
        _id: false,
    }
);

export const reviewSchema: Schema = new Schema<Review>(
    {
        addedAt: {
            type: Date,
        },
        feedback: {
            type: String,
        },
        stars: {
            type: Number,
        },
    },
    {
        timestamps: false,
        _id: false,
    }
);

const barcodedFoodSchema: Schema = new Schema<IBarcodedFood>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        imageUrl: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            required: true,
            enum: Object.values(ScanningStatus),
        },
        title: {
            type: String,
        },
        grams: {
            type: Number,
        },
        calories: {
            type: Number,
        },
        proteinG: {
            type: Number,
        },
        carbsG: {
            type: Number,
        },
        fatsG: {
            type: Number,
        },
        fiberG: {
            type: Number,
        },
        sugarG: {
            type: Number,
        },
        sodiumMg: {
            type: Number,
        },
        healthScore: {
            type: Number,
        },
        review: reviewSchema,
        ingredients: [ingredientSchema],
        userComment: {
            type: String,
        },
        scanningError: {
            type: String,
        },
        createdAt: {
            type: Date,
            required: true,
            default: Date.now,
        },
        updatedAt: {
            type: Date,
            required: true,
            default: Date.now,
        },
        barcode: {
            type: String,
        },
    },
    {
        timestamps: false,
        versionKey: false,
        collection: 'barcodedFoods',
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

const BarcodedFoodModel = mongoose.model<
    IBarcodedFood,
    mongoose.Model<IBarcodedFood>
>('BarcodedFood', barcodedFoodSchema);

export default BarcodedFoodModel;


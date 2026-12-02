import mongoose, { Schema } from 'mongoose';
import { IScannedFood } from '../types/IScannedFood';
import { Ingredient, ScanningStatus } from '../generated/graphql';
import { reviewSchema } from './BarcodedFoodModel';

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

const scannedFoodSchema: Schema = new Schema<IScannedFood>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        imageUrl: {
            type: String,
        },
        foodDescription: {
            type: String,
        },
        status: {
            type: String,
            required: true,
            enum: Object.values(ScanningStatus),
        },
        userComment: {
            type: String,
        },
        scanningError: {
            type: String,
        },
        title: {
            type: String,
        },
        grams: {
            type: Number,
        },
        portions: {
            type: Number,
            default: 1,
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
    },
    {
        timestamps: false,
        versionKey: false,
        collection: 'scannedFoods',
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

// Validation: either imageUrl or foodDescription must be provided
scannedFoodSchema.pre('validate', function (next) {
    if (!this.imageUrl && !this.foodDescription) {
        const error = new Error('Either imageUrl or foodDescription must be provided');
        return next(error);
    }
    next();
});

const ScannedFoodModel = mongoose.model<
    IScannedFood,
    mongoose.Model<IScannedFood>
>('ScannedFood', scannedFoodSchema);

export default ScannedFoodModel;

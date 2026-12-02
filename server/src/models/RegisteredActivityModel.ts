import mongoose, { Schema } from 'mongoose';
import { IRegisteredActivity } from '../types/IRegisteredActivity';
import {
    RegisteredActivityType,
    RegisteredIntensityLevel,
} from '../generated/graphql';

const registeredActivitySchema: Schema = new Schema<IRegisteredActivity>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        type: {
            type: String,
            required: true,
            enum: Object.values(RegisteredActivityType),
        },
        durationMin: {
            type: Number,
            required: true,
        },
        intensityLevel: {
            type: String,
            required: true,
            enum: Object.values(RegisteredIntensityLevel),
        },
        calories: {
            type: Number,
            required: true,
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
    },
    {
        timestamps: false,
        versionKey: false,
        collection: 'registeredActivities',
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

const RegisteredActivityModel = mongoose.model<
    IRegisteredActivity,
    mongoose.Model<IRegisteredActivity>
>('RegisteredActivity', registeredActivitySchema);

export default RegisteredActivityModel;

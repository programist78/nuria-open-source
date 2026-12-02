import mongoose, { Schema } from 'mongoose';
import { IWeightDynamic, IWeightStatistic } from '../types/IWeightDynamic';

const weightStatisticSchema: Schema = new Schema<IWeightStatistic>(
    {
        date: {
            type: Date,
            required: true,
        },
        weightKg: {
            type: Number,
            required: true,
        },
    },
    {
        _id: false,
        versionKey: false,
    }
);

const weightDynamicSchema: Schema = new Schema<IWeightDynamic>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
        },
        startedWithWeightKg: {
            type: Number,
            required: true,
        },
        goalWeightKg: {
            type: Number,
            required: true,
        },
        currentWeightKg: {
            type: Number,
            required: true,
        },
        weightStatistic: {
            type: [weightStatisticSchema],
            default: [],
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'weightDynamics',
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

const WeightDynamicModel = mongoose.model<
    IWeightDynamic,
    mongoose.Model<IWeightDynamic>
>('WeightDynamic', weightDynamicSchema);

export default WeightDynamicModel;


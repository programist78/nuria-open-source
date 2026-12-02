import mongoose, { Schema } from 'mongoose';
import { IWaterTrackerRecord } from '../../types/waterTracker/IWaterTrackerRecord';

const waterTrackerRecordSchema: Schema = new Schema<IWaterTrackerRecord>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        recordedMl: {
            type: Number,
            required: true,
            default: 0,
        },
        createdAt: {
            type: Date,
            required: true,
            default: Date.now,
        },
    },
    {
        timestamps: false,
        versionKey: false,
        collection: 'waterTrackerRecords',
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

const WaterTrackerRecordModel = mongoose.model<
    IWaterTrackerRecord,
    mongoose.Model<IWaterTrackerRecord>
>('WaterTrackerRecord', waterTrackerRecordSchema);

export default WaterTrackerRecordModel;

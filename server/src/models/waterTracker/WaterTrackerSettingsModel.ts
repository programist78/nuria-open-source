import mongoose, { Schema } from 'mongoose';
import { UnitType } from '../../generated/graphql';
import { IWaterTrackerSettings } from '../../types/waterTracker/IWaterTrackerSettings';

const waterTrackerSettingsSchema: Schema = new Schema<IWaterTrackerSettings>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
        },
        isWaterTrackerEnabled: {
            type: Boolean,
            required: true,
            default: true,
        },
        stepMl: {
            type: Number,
            required: true,
            default: 250,
        },
        unitType: {
            type: String,
            required: true,
            enum: Object.values(UnitType),
            default: UnitType.Milliliter,
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'waterTrackerSettings',
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

const WaterTrackerSettingsModel = mongoose.model<
    IWaterTrackerSettings,
    mongoose.Model<IWaterTrackerSettings>
>('WaterTrackerSettings', waterTrackerSettingsSchema);

export default WaterTrackerSettingsModel;

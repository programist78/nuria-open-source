import mongoose, { Schema } from 'mongoose';
import { INotificationMarketingStat } from '../types/INotificationMarketingStat';
import { NotificationType } from '../generated/graphql';

const notificationMarketingStatSchema: Schema = new Schema<INotificationMarketingStat>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        notificationType: {
            type: String,
            required: true,
            enum: Object.values(NotificationType),
        },
        sentAt: {
            type: Date,
            required: true,
            default: Date.now,
        },
        hasActiveTrial: {
            type: Boolean,
            required: true,
            default: false,
        },
        daysSinceRegistration: {
            type: Number,
            required: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'notificationMarketingStats',
    }
);

// Index для швидкого пошуку за датою
notificationMarketingStatSchema.index({ sentAt: -1 });
notificationMarketingStatSchema.index({ userId: 1, sentAt: -1 });

const NotificationMarketingStatModel = mongoose.model<
    INotificationMarketingStat,
    mongoose.Model<INotificationMarketingStat>
>('NotificationMarketingStat', notificationMarketingStatSchema);

export default NotificationMarketingStatModel;

import { Document, Types } from 'mongoose';
import { NotificationType } from '../generated/graphql';

export interface INotificationMarketingStat extends Document {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    notificationType: NotificationType; // WELCOME, SUBSCRIPTION_DISCOUNT, etc.
    sentAt: Date;
    hasActiveTrial: boolean;
    daysSinceRegistration: number;
    createdAt: Date;
    updatedAt: Date;
}

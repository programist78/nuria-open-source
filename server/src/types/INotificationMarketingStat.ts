import { Document, Types } from 'mongoose';
import { NotificationType } from '../generated/graphql';

export interface INotificationMarketingStat extends Document {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    notificationType: NotificationType; // WELCOME, SUBSCRIPTION_DISCOUNT, etc.
    sentAt: Date;
    hasActiveTrial: boolean; // Чи був active trial на момент відправки
    daysSinceRegistration: number; // Скільки днів з моменту реєстрації
    createdAt: Date;
    updatedAt: Date;
}

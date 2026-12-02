import { Document, Types } from 'mongoose';

export interface IEmailMarketingStat extends Document {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    emailType: string; // WELCOME, FIRST_DAY_FOLLOWUP, etc.
    sentAt: Date;
    hasActiveTrial: boolean; // Чи був active trial на момент відправки
    daysSinceRegistration: number; // Скільки днів з моменту реєстрації
    createdAt: Date;
    updatedAt: Date;
}

import { Document, Types } from 'mongoose';

export interface IEmailMarketingStat extends Document {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    emailType: string; // WELCOME, FIRST_DAY_FOLLOWUP, etc.
    sentAt: Date;
    hasActiveTrial: boolean;
    daysSinceRegistration: number;
    createdAt: Date;
    updatedAt: Date;
}

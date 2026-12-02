import mongoose, { Schema } from 'mongoose';
import { IEmailMarketingStat } from '../types/IEmailMarketingStat';
import { EmailTemplateType } from '../types/email/IEmailCampaign';

const emailMarketingStatSchema: Schema = new Schema<IEmailMarketingStat>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        emailType: {
            type: String,
            required: true,
            enum: Object.values(EmailTemplateType),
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
        collection: 'emailMarketingStats',
    }
);

// Index для швидкого пошуку за датою
emailMarketingStatSchema.index({ sentAt: -1 });
emailMarketingStatSchema.index({ userId: 1, sentAt: -1 });

const EmailMarketingStatModel = mongoose.model<
    IEmailMarketingStat,
    mongoose.Model<IEmailMarketingStat>
>('EmailMarketingStat', emailMarketingStatSchema);

export default EmailMarketingStatModel;

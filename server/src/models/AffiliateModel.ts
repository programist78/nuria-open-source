import mongoose, { Schema } from 'mongoose';
import { IAffiliate } from '../types/IAffiliate';

const affiliateSchema: Schema = new Schema<IAffiliate>(
    {
        firstName: {
            type: String,
            required: true,
        },
        lastName: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        passwordHash: {
            type: String,
            required: true,
        },
        referralCode: {
            type: String,
            required: true,
            unique: true,
        },
        referralUserIds: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        conversions: [
            {
                userId: {
                    type: Schema.Types.ObjectId,
                    ref: 'User',
                    required: true,
                },
                firstConversionDate: {
                    type: Date,
                    required: true,
                },
            },
        ],
        totalEarnings: {
            type: Number,
            required: true,
            default: 0,
        },
        balance: {
            type: Number,
            required: true,
            default: 0,
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'affiliates',
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

const AffiliateModel = mongoose.model<IAffiliate, mongoose.Model<IAffiliate>>(
    'Affiliate',
    affiliateSchema
);

export default AffiliateModel;

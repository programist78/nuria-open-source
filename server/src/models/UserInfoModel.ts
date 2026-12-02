import mongoose, { Schema } from 'mongoose';
import {
    Accomplishment,
    Gender,
    Goal,
    HowManyWorkouts,
    StoppingYou,
    SpecificDiet,
    WhereDidYouHearAboutUs,
    UnitSystem,
} from '../generated/graphql';
import { IUserInfo } from '../types/IUserInfo';

const userInfoSchema: Schema = new Schema<IUserInfo>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true,
        },
        gender: {
            type: String,
            required: true,
            enum: Object.values(Gender),
        },
        howManyWorkouts: {
            type: String,
            required: true,
            enum: Object.values(HowManyWorkouts),
        },
        whereDidYouHearAboutUs: {
            type: String,
            required: true,
            enum: Object.values(WhereDidYouHearAboutUs),
            default: WhereDidYouHearAboutUs.Other
        },
        heightInCm: {
            type: Number,
            required: true,
        },
        weightInKg: {
            type: Number,
            required: true,
        },
        bornDate: {
            type: Date,
            required: true,
        },
        goal: {
            type: String,
            required: true,
            enum: Object.values(Goal),
        },
        goalWeightInKg: {
            type: Number,
            required: false,
        },
        speedPerWeek: {
            type: Number,
            required: false,
        },
        stoppingYou: {
            type: String,
            required: true,
            enum: Object.values(StoppingYou),
        },
        specificDiet: {
            type: String,
            required: true,
            enum: Object.values(SpecificDiet),
        },
        accomplishment: {
            type: String,
            required: true,
            enum: Object.values(Accomplishment),
        },
        unitSystem: {
            type: String,
            required: true,
            enum: Object.values(UnitSystem),
            default: UnitSystem.Metric,
        },
        referralCode: {
            type: String,
            required: false,
        },
        voiceModeLang: {
            type: String,
        },
    },
    {
        timestamps: true,
        versionKey: false,
        collection: 'userInfos',
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

const UserInfoModel = mongoose.model<IUserInfo, mongoose.Model<IUserInfo>>(
    'UserInfo',
    userInfoSchema
);

export default UserInfoModel;

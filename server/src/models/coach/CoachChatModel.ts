import mongoose, { Schema } from 'mongoose';
import { ICoachChat } from '../../types/coach/ICoachChat';

const coachChatSchema: Schema = new Schema<ICoachChat>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        title: {
            type: String,
            required: true,
        },
        createdAt: {
            type: Date,
            required: true,
            default: new Date(),
        },
    },
    {
        timestamps: false,
        versionKey: false,
        collection: 'coachChats',
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

const CoachChatModel = mongoose.model<ICoachChat, mongoose.Model<ICoachChat>>(
    'CoachChat',
    coachChatSchema
);

export default CoachChatModel;

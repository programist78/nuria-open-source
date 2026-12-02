import mongoose, { Schema } from 'mongoose';
import { IChatMessage } from '../../types/coach/IChatMessage';
import { ChatMessageFeature, ChatMessageFrom } from '../../generated/graphql';

const chatMessageSchema: Schema = new Schema<IChatMessage>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        chatId: {
            type: Schema.Types.ObjectId,
            ref: 'CoachChat',
            required: true,
        },
        from: {
            type: String,
            required: true,
            enum: Object.values(ChatMessageFrom),
        },
        feature: {
            type: String,
            enum: Object.values(ChatMessageFeature),
        },
        text: {
            type: String,
        },
        fileUrl: {
            type: String,
        },
        imageUrls: [
            {
                type: String,
            },
        ],
        createdAt: {
            type: Date,
            required: true,
            default: Date.now,
        },
        sources: [
            {
                url: {
                    type: String,
                },
                title: {
                    type: String,
                },
            },
        ],
    },
    {
        timestamps: false,
        versionKey: false,
        collection: 'chatMessages',
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

chatMessageSchema.pre('validate', function (next) {
    if (!this.text && !this.fileUrl && !this.imageUrls) {
        const error = new Error(
            'At least one of text, file, or image must be provided for chat message'
        );
        return next(error);
    }
    next();
});

const ChatMessageModel = mongoose.model<
    IChatMessage,
    mongoose.Model<IChatMessage>
>('ChatMessage', chatMessageSchema);

export default ChatMessageModel;

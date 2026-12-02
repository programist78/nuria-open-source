import { ChatMessage, ChatMessageFrom } from '../../../generated/graphql';
import { IChatMessage } from '../../../types/coach/IChatMessage';

export const toChatMessagesDto = (
    chatMessages: IChatMessage[]
): ChatMessage[] => {
    return chatMessages.map((chatMessage) => {
        return {
            id: chatMessage._id.toString(),
            userId: chatMessage.userId.toString(),
            chatId: chatMessage.chatId.toString(),
            from: chatMessage.from,
            feature: chatMessage.feature,
            text: chatMessage.text,
            fileUrl: chatMessage.fileUrl,
            imageUrls: chatMessage.imageUrls,
            createdAt: chatMessage.createdAt,
            //TODO: change on real data
            sources:
                chatMessage.from === ChatMessageFrom.Coach
                    ? [
                        {
                            url: 'https://www.google.com',
                            title: 'Example 1',
                        },
                        {
                            url: 'https://www.google.com',
                            title: 'Example 2',
                        },
                        {
                            url: 'https://www.google.com',
                            title: 'Example 3',
                        },
                    ]
                    : undefined,
        };
    });
};

import { QUERY } from "@/config/apollo";
import { gql } from "@apollo/client";
import { ChatMessageType } from "./createChatMessage";

export type GetChatMessagesInput = {
  limit: number;
  offset: number;
  chatId: string;
};

const GET_CHAT_MESSAGES = gql`
  query GetChatMessages($input: GetChatMessagesInput) {
    getChatMessages(input: $input) {
      messages {
        id
        userId
        chatId
        from
        feature
        text
        fileUrl
        imageUrls
        sources {
          title
          url
        }
        createdAt
      }
      nextOffset
      hasMore
    }
  }
`;

export interface GetChatMessagesResponseType {
  getChatMessages: {
    messages: ChatMessageType[];
    nextOffset: number;
    hasMore: boolean;
  };
}

export const getChatMessagesQuery = async (variables: {
  input: GetChatMessagesInput;
}) => {
  try {
    const response = await QUERY<GetChatMessagesResponseType>({
      query: GET_CHAT_MESSAGES,
      variables,
      fetchPolicy: "no-cache",
    });
    return response;
  } catch (error) {
    console.error("Error fetching chat messages:", error);
    throw error;
  }
};

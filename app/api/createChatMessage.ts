import { MUTATE } from "@/config/apollo";
import { OptionEnum } from "@/types/coach";
import { gql } from "@apollo/client";

export type CreateChatMessageInput = {
  chatId?: string | null;
  createdAt: string;
  feature?: OptionEnum | null;
  fileUrl?: string | null;
  imageUrls?: Array<string> | null;
  language: string;
  text?: string;
};

const CREATE_CHAT_MESSAGE = gql`
  mutation CreateChatMessage($input: CreateChatMessageInput) {
    createChatMessage(input: $input) {
      id
      userId
      chatId
      from
      feature
      text
      fileUrl
      imageUrls
      createdAt
    }
  }
`;

export interface ChatMessageSource {
  title: string;
  url: string;
}

export interface ChatMessageType {
  id: string;
  userId: string;
  chatId: string | null;
  from: FromType;
  feature?: OptionEnum | null;
  text?: string | null;
  fileUrl?: string | null;
  imageUrls?: Array<string> | null;
  sources?: Array<ChatMessageSource> | null;
  createdAt: string;
}

export interface CreateChatMessageResponseType {
  createChatMessage: ChatMessageType;
}

export type FromType = "COACH" | "USER";

export const createChatMesageMutation = async (variables: {
  input: CreateChatMessageInput;
}) => {
  try {
    const response = await MUTATE<CreateChatMessageResponseType>({
      mutation: CREATE_CHAT_MESSAGE,
      variables,
    });
    return response;
  } catch (error) {
    console.error("Error creating chat message:", error);
    throw error;
  }
};

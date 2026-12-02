import { QUERY } from "@/config/apollo";
import { gql } from "@apollo/client";

export type GetCoachChatsInput = {
  limit: number;
  offset: number;
};

const GET_COACH_CHATS = gql`
  query GetCoachChats($input: OffsetLimitInput) {
    getCoachChats(input: $input) {
      chats {
        id
        userId
        title
        createdAt
      }
      nextOffset
      hasMore
    }
  }
`;

export interface ChatType {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
}

export interface GetCoachChatsResponseType {
  getCoachChats: {
    chats: ChatType[];
    nextOffset: number;
    hasMore: boolean;
  };
}

export const getCoachChatsQuery = async (variables: {
  input: GetCoachChatsInput;
}) => {
  try {
    const response = await QUERY<GetCoachChatsResponseType>({
      query: GET_COACH_CHATS,
      variables,
      fetchPolicy: "no-cache",
    });
    return response;
  } catch (error) {
    console.error("Error fetching ine coach chat info:", error);
    throw error;
  }
};

import { QUERY } from "@/config/apollo";
import { gql } from "@apollo/client";
import { ChatType } from "./getCoachChats";

export type GetOneCoachChatInput = {
  id: string;
};

const GET_ONE_COACH_CHAT = gql`
  query GetOneCoachChat($input: GetOneCoachChatInput) {
    getOneCoachChat(input: $input) {
      id
      userId
      title
      createdAt
    }
  }
`;

export interface GetOneCoachChatResponseType {
  getOneCoachChat: ChatType;
}

export const getOneCoachChatQuery = async (variables: {
  input: GetOneCoachChatInput;
}) => {
  try {
    const response = await QUERY<GetOneCoachChatResponseType>({
      query: GET_ONE_COACH_CHAT,
      variables,
      fetchPolicy: "no-cache",
    });
    return response;
  } catch (error) {
    console.error("Error fetching ine coach chat info:", error);
    throw error;
  }
};

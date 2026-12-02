import { gql } from "@apollo/client";
import { UserType } from "@/types/shared";
import { QUERY } from "@/config/apollo";

export const GET_USER_BY_TOKEN = gql`
  query GetUserByToken {
    getUserByToken {
      user {
        id
        email
        lastReviewRequestedAt
        isManualSubscription
        isScanningInstructionsShown
      }
      token
    }
  }
`;

export interface GetUserByTokenResponseType {
  getUserByToken: {
    user: UserType;
    token: string;
  };
}

export const getUserByTokenQuery = () =>
  QUERY<GetUserByTokenResponseType>({
    query: GET_USER_BY_TOKEN,
    fetchPolicy: "no-cache",
  });

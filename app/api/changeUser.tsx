import { gql } from "@apollo/client";
import { MUTATE } from "../config/apollo";
import { AuthMethod } from "./authThrowThirdParty";

export const CHANGE_USER = gql`
  mutation ChangeUser($input: ChangeUserInput!) {
    changeUser(input: $input)
  }
`;

export interface ChangeUserInput {
  input: {
    authMethod?: AuthMethod;
    lastReviewRequestedAt?: string;
    isScanningInstructionsShown?: boolean | null
  };
}

export interface ChangeUserResponseType {
  changeUser: boolean;
}

export const changeUserMutation = (variables: ChangeUserInput) =>
  MUTATE<ChangeUserResponseType, ChangeUserInput>({
    mutation: CHANGE_USER,
    variables,
    fetchPolicy: "no-cache",
  });

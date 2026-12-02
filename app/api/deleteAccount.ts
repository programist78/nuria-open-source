import { gql } from "@apollo/client";
import { MUTATE } from "../config/apollo";

export const DELETE_ACCOUNT = gql`
  mutation DeleteAccount {
    deleteAccount
  }
`;

export interface DeleteAccountResponseType {
  deleteAccount: boolean;
}

export const deleteAccountMutation = () =>
  MUTATE<DeleteAccountResponseType>({
    mutation: DELETE_ACCOUNT,
    fetchPolicy: "no-cache",
  });


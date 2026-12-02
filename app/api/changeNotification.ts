import { MUTATE } from "@/config/apollo";
import { gql } from "@apollo/client";

export type ChangeNotificationInput = {
  expirationTime: string | null;
  isActive: boolean | null;
  lastRequestedAt: string | null;
  token: string | null;
};

const CHANGE_NOTIFICATION = gql`
  mutation ChangeNotification($input: ChangeNotificationInput!) {
    changeNotification(input: $input)
  }
`;

export const changeNotificationMutation = async (variables: {
  input: ChangeNotificationInput;
}) => {
  try {
    const response = await MUTATE({
      mutation: CHANGE_NOTIFICATION,
      variables,
    });
    return response;
  } catch (error) {
    console.error("Error changing notification:", error);
    throw error;
  }
};

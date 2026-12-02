import { MUTATE } from "@/config/apollo";
import { gql } from "@apollo/client";

const DELETE_REGISTERED_ACTIVITY = gql`
  mutation DeleteRegisteredActivity($registeredActivityId: ID!) {
    deleteRegisteredActivity(registeredActivityId: $registeredActivityId)
  }
`;

export interface DeleteRegisteredActivityResponseType {
  deleteRegisteredActivity: boolean;
}

export interface DeleteRegisteredActivityVariables {
  registeredActivityId: string;
}

export const deleteRegisteredActivityMutation = async (
  variables: DeleteRegisteredActivityVariables
) => {
  try {
    const response = await MUTATE<
      DeleteRegisteredActivityResponseType,
      DeleteRegisteredActivityVariables
    >({
      mutation: DELETE_REGISTERED_ACTIVITY,
      variables,
    });

    return response;
  } catch (error) {
    console.error("Error deleting scanned food:", error);
    throw error;
  }
};

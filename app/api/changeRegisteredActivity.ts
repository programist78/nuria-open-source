import { MUTATE } from "@/config/apollo";
import { gql } from "@apollo/client";

export type ChangeRegisteredActivityInput = {
  registeredActivityId: string;
  type?: string;
  durationMin?: number;
  intensityLevel?: string;
  calories?: number;
};

const CHANGE_REGISTERED_ACTIVITY = gql`
  mutation ChangeRegisteredActivity($input: ChangeRegisteredActivityInput!) {
    changeRegisteredActivity(input: $input)
  }
`;

export const changeRegisteredActivityMutation = async (variables: {
  input: ChangeRegisteredActivityInput;
}) => {
  try {
    const response = await MUTATE({
      mutation: CHANGE_REGISTERED_ACTIVITY,
      variables,
    });
    return response;
  } catch (error) {
    console.error("Error changing registered activity:", error);
    throw error;
  }
};


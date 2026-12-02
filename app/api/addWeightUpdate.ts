import { MUTATE } from "@/config/apollo";
import { gql } from "@apollo/client";

export type AddWeightUpdateInput = {
  weightKg: number;
};

const ADD_WEIGHT_UPDATE = gql`
  mutation AddWeightUpdate($input: AddWeightUpdateInput!) {
    addWeightUpdate(input: $input)
  }
`;

export const addWeightUpdateMutation = async (variables: {
  input: AddWeightUpdateInput;
}) => {
  try {
    const response = await MUTATE({
      mutation: ADD_WEIGHT_UPDATE,
      variables,
    });
    return response;
  } catch (error) {
    console.error("Error adding weight update:", error);
    throw error;
  }
};


import { MUTATE } from "@/config/apollo";
import { gql } from "@apollo/client";

const DELETE_BARCODED_FOOD = gql`
  mutation DeleteBarcodedFood($barcodedFoodId: ID!) {
    deleteBarcodedFood(barcodedFoodId: $barcodedFoodId)
  }
`;

export interface DeleteBarcodedFoodResponseType {
  deleteBarcodedFood: boolean;
}

export interface DeleteBarcodedFoodVariables {
  barcodedFoodId: string;
}

export const deleteBarcodedFoodMutation = async (
  variables: DeleteBarcodedFoodVariables
) => {
  try {
    const response = await MUTATE<
      DeleteBarcodedFoodResponseType,
      DeleteBarcodedFoodVariables
    >({
      mutation: DELETE_BARCODED_FOOD,
      variables,
    });

    return response;
  } catch (error) {
    console.error("Error deleting scanned food:", error);
    throw error;
  }
};

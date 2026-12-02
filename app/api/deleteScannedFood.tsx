import { MUTATE } from "@/config/apollo";
import { gql } from "@apollo/client";

const DELETE_SCANNED_FOOD = gql`
  mutation DeleteScannedFood($scannedFoodId: ID!) {
    deleteScannedFood(scannedFoodId: $scannedFoodId)
  }
`;

export interface DeleteScannedFoodResponseType {
  deleteScannedFood: boolean;
}

export interface DeleteScannedFoodVariables {
  scannedFoodId: string;
}

export const deleteScannedFoodFoodMutation = async (
  variables: DeleteScannedFoodVariables
) => {
  try {
    const response = await MUTATE<
      DeleteScannedFoodResponseType,
      DeleteScannedFoodVariables
    >({
      mutation: DELETE_SCANNED_FOOD,
      variables,
    });

    return response;
  } catch (error) {
    console.error("Error deleting scanned food:", error);
    throw error;
  }
};

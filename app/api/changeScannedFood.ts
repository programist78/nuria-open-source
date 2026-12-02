import { MUTATE } from "@/config/apollo";
import { gql } from "@apollo/client";

export type IngredientInputType = {
  title: string;
  calories: number;
  portion: string;
};

export type ChangeScannedFoodInput = {
  scannedFoodId: string;
  title?: string;
  portions?: number;
  calories?: number;
  proteinG?: number;
  carbsG?: number;
  fatsG?: number;
  fiberG?: number;
  sugarG?: number;
  sodiumMg?: number;
  healthScore?: number;
  imageUrl?: string;
  grams?: number;
  ingredients?: IngredientInputType[];
};

const CHANGE_SCANNED_FOOD = gql`
  mutation ChangeScannedFood($input: ChangeScannedFoodInput!) {
    changeScannedFood(input: $input)
  }
`;

export const changeScannedFoodMutation = async (variables: {
  input: ChangeScannedFoodInput;
}) => {
  try {
    const response = await MUTATE({
      mutation: CHANGE_SCANNED_FOOD,
      variables,
    });
    return response;
  } catch (error) {
    console.error("Error changing scanned food:", error);
    throw error;
  }
};

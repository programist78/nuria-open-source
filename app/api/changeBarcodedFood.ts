import { MUTATE } from "@/config/apollo";
import { gql } from "@apollo/client";

export type IngredientInputType = {
  title: string;
  calories: number;
  portion: string;
};

export type ChangeBarcodedFoodInput = {
  barcodedFoodId: string;
  title?: string;
  grams?: number;
  calories?: number;
  proteinG?: number;
  carbsG?: number;
  fatsG?: number;
  fiberG?: number;
  sugarG?: number;
  sodiumMg?: number;
  healthScore?: number;
  imageUrl?: string;
  ingredients?: IngredientInputType[];
};

const CHANGE_BARCODED_FOOD = gql`
  mutation ChangeBarcodedFood($input: ChangeBarcodedFoodInput!) {
    changeBarcodedFood(input: $input)
  }
`;

export const changeBarcodedFoodMutation = async (variables: {
  input: ChangeBarcodedFoodInput;
}) => {
  try {
    const response = await MUTATE({
      mutation: CHANGE_BARCODED_FOOD,
      variables,
    });
    return response;
  } catch (error) {
    console.error("Error changing barcoded food:", error);
    throw error;
  }
};


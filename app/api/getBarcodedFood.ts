import { QUERY } from "@/config/apollo";
import { gql } from "@apollo/client";
import { ReviewType } from "./getHomeStatisticByDay";

export type IngredientType = {
  title: string;
  calories: number;
  portion: string;
};

export type BarcodedFoodDetailType = {
  id: string;
  userId: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  status: string;
  scanningError: string | null;
  title: string;
  grams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  fiberG: number;
  sugarG: number;
  sodiumMg: number;
  healthScore: number;
  ingredients: IngredientType[];
  review?: ReviewType;
};

const GET_BARCODED_FOOD = gql`
  query GetBarcodedFood($barcodedFoodId: ID!) {
    getBarcodedFood(barcodedFoodId: $barcodedFoodId) {
      id
      userId
      imageUrl
      createdAt
      updatedAt
      status
      scanningError
      title
      grams
      calories
      proteinG
      carbsG
      fatsG
      fiberG
      sugarG
      sodiumMg
      healthScore
      ingredients {
        title
        calories
        portion
      }
      review {
        addedAt
        feedback
        stars
      }
    }
  }
`;

export interface GetBarcodedFoodResponseType {
  getBarcodedFood: BarcodedFoodDetailType;
}

export const getBarcodedFoodQuery = async (variables: {
  barcodedFoodId: string;
}) => {
  try {
    const response = await QUERY<GetBarcodedFoodResponseType>({
      query: GET_BARCODED_FOOD,
      variables,
      fetchPolicy: "no-cache",
    });
    return response;
  } catch (error) {
    console.error("Error fetching barcoded food:", error);
    throw error;
  }
};

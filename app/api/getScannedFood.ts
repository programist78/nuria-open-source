import { QUERY } from "@/config/apollo";
import { gql } from "@apollo/client";
import { ReviewType } from "./getHomeStatisticByDay";

export type IngredientType = {
  title: string;
  calories: number;
  portion: string;
};

export type ScannedFoodDetailType = {
  id: string;
  userId: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  status: string;
  scanningError: string | null;
  title: string;
  portions: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  fiberG: number;
  sugarG: number;
  sodiumMg: number;
  healthScore: number;
  grams?: number | null;
  ingredients: IngredientType[];
  review: ReviewType | undefined
};

const GET_SCANNED_FOOD = gql`
  query GetScannedFood($scannedFoodId: ID!) {
    getScannedFood(scannedFoodId: $scannedFoodId) {
      id
      userId
      imageUrl
      createdAt
      updatedAt
      status
      scanningError
      title
      portions
      calories
      proteinG
      carbsG
      fatsG
      fiberG
      sugarG
      sodiumMg
      healthScore
      grams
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

export interface GetScannedFoodResponseType {
  getScannedFood: ScannedFoodDetailType;
}

export const getScannedFoodQuery = async (variables: {
  scannedFoodId: string;
}) => {
  try {
    const response = await QUERY<GetScannedFoodResponseType>({
      query: GET_SCANNED_FOOD,
      variables,
      fetchPolicy: "no-cache",
    });
    return response;
  } catch (error) {
    console.error("Error fetching scanned food:", error);
    throw error;
  }
};

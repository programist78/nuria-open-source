import { gql } from "@apollo/client";
import { MUTATE } from "../config/apollo";

export const SAVE_DAILY_RECOMMENDATIONS = gql`
  mutation SaveDailyRecommendations($input: SaveDailyRecommendationsInput) {
    saveDailyRecommendations(input: $input)
  }
`;

export interface SaveDailyRecommendationsInputType {
  input: {
    calories?: number;
    carbs?: number;
    fats?: number;
    protein?: number;
    healthScore?: number;
    fiber?: number;
    sugar?: number;
    sodium?: number;
  };
}

export interface SaveDailyRecommendationsResponseType {
  saveDailyRecommendations: boolean;
}

export const saveDailyRecommendationsMutation = (
  variables: SaveDailyRecommendationsInputType
) =>
  MUTATE<SaveDailyRecommendationsResponseType, SaveDailyRecommendationsInputType>({
    mutation: SAVE_DAILY_RECOMMENDATIONS,
    variables,
    fetchPolicy: "no-cache",
  });


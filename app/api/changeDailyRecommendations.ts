import { gql } from "@apollo/client";
import { MUTATE } from "../config/apollo";

export const CHANGE_DAILY_RECOMMENDATIONS = gql`
  mutation ChangeDailyRecommendations($input: ChangeDailyRecommendationsInput) {
    changeDailyRecommendations(input: $input)
  }
`;

export interface ChangeDailyRecommendationsInput {
  input: {
    calories?: number | null;
    carbs?: number | null;
    protein?: number | null;
    fats?: number | null;
    fiber?: number | null;
    sugar?: number | null;
    sodium?: number | null;
    healthScore?: number | null;
  };
}

export interface ChangeDailyRecommendationsResponseType {
  changeDailyRecommendations: boolean;
}

export const changeDailyRecommendationsMutation = (
  variables: ChangeDailyRecommendationsInput
) =>
  MUTATE<ChangeDailyRecommendationsResponseType, ChangeDailyRecommendationsInput>({
    mutation: CHANGE_DAILY_RECOMMENDATIONS,
    variables,
    fetchPolicy: "no-cache",
  });


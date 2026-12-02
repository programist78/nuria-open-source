import { gql } from "@apollo/client";
import { QUERY } from "../config/apollo";
import {
  GenderEnum,
  GoalEnum,
  HowManyWorkoutsEnum,
  SpecificDietEnum,
} from "./saveUserInfo";

export const GET_APPROPRIATE_DAILY_RECOMMENDATIONS = gql`
  query GetAppropriateDailyRecommendations($input: GetAppropriateDailyRecommendationsInput) {
    getAppropriateDailyRecommendations(input: $input) {
      calories
      carbs
      protein
      fats
      healthScore
      fiber
      sugar
      sodium
    }
  }
`;

export interface GetAppropriateDailyRecommendationsInputType {
  input: {
    bornDate?: string;
    gender?: GenderEnum;
    goal?: GoalEnum;
    goalWeightInKg?: number;
    heightInCm?: number;
    howManyWorkouts?: HowManyWorkoutsEnum;
    specificDiet?: SpecificDietEnum;
    speedPerWeek?: number;
    weightInKg?: number;
  };
}

export interface DailyRecommendationsType {
  calories: number;
  carbs: number;
  protein: number;
  fats: number;
  healthScore: number;
  fiber: number;
  sugar: number;
  sodium: number;
}

export interface GetAppropriateDailyRecommendationsResponseType {
  getAppropriateDailyRecommendations: DailyRecommendationsType;
}

export const getAppropriateDailyRecommendationsQuery = (
  variables: GetAppropriateDailyRecommendationsInputType
) =>
  QUERY<GetAppropriateDailyRecommendationsResponseType, GetAppropriateDailyRecommendationsInputType>({
    query: GET_APPROPRIATE_DAILY_RECOMMENDATIONS,
    variables,
    fetchPolicy: "no-cache",
  });


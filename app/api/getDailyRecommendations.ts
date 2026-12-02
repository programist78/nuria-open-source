import { gql } from "@apollo/client";
import { QUERY } from "../config/apollo";

export const GET_DAILY_RECOMMENDATIONS = gql`
  query GetDailyRecommendations {
    getDailyRecommendations {
      id
      userId
      calories
      carbs
      protein
      fats
      fiber
      sugar
      sodium
      healthScore
    }
  }
`;

export interface DailyRecommendationsType {
  id: string;
  userId: string;
  calories: number;
  carbs: number;
  protein: number;
  fats: number;
  fiber: number;
  sugar: number;
  sodium: number;

  healthScore: number;
}

export interface GetDailyRecommendationsResponseType {
  getDailyRecommendations: DailyRecommendationsType;
}

export const getDailyRecommendationsQuery = () =>
  QUERY<GetDailyRecommendationsResponseType>({
    query: GET_DAILY_RECOMMENDATIONS,
    fetchPolicy: "no-cache",
  });


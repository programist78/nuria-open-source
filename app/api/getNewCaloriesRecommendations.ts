import { QUERY } from "@/config/apollo";
import { gql } from "@apollo/client";

export type GetNewCaloriesRecommendationsInput = {
  currentWeight: number;
  previousWeight: number;
};

const GET_NEW_CALORIES_RECOMMENDATIONS = gql`
  query GetNewCaloriesRecommendations(
    $input: GetNewCaloriesRecommendationsInput!
  ) {
    getNewCaloriesRecommendations(input: $input) {
      previousCalories
      newCalories
    }
  }
`;

export interface GetNewCaloriesRecommendationsResponseType {
  getNewCaloriesRecommendations: {
    previousCalories: number;
    newCalories: number;
  };
}

export const getNewCaloriesRecommendationsQuery = async (variables: {
  input: GetNewCaloriesRecommendationsInput;
}) => {
  try {
    const response = await QUERY<GetNewCaloriesRecommendationsResponseType>({
      query: GET_NEW_CALORIES_RECOMMENDATIONS,
      variables,
      fetchPolicy: "no-cache",
    });
    return response;
  } catch (error) {
    console.error("Error fetching:", error);
    throw error;
  }
};

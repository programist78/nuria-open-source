import { MUTATE } from "@/config/apollo";
import { gql } from "@apollo/client";

export type ReviewInputType = {
  feedback?: string;
  stars: number;
};

export type AddBarcodedFoodReviewInput = {
  barcodedFoodId: string;
  review: ReviewInputType;
};

const ADD_BARCODED_FOOD_REVIEW = gql`
  mutation AddBarcodedFoodReview($input: AddBarcodedFoodReviewInput!) {
    addBarcodedFoodReview(input: $input)
  }
`;

export const addBarcodedFoodReviewMutation = async (variables: {
  input: AddBarcodedFoodReviewInput;
}) => {
  try {
    const response = await MUTATE({
      mutation: ADD_BARCODED_FOOD_REVIEW,
      variables,
    });
    return response;
  } catch (error) {
    console.error("Error adding add barcoded review update:", error);
    throw error;
  }
};

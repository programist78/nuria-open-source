import { MUTATE } from "@/config/apollo";
import { gql } from "@apollo/client";
import { ReviewInputType } from "./addBarcodedFoodReview";

export type AddScannedFoodReviewInput = {
  scannedFoodId: string;
  review: ReviewInputType;
};

const ADD_SCANNED_FOOD_REVIEW = gql`
  mutation AddScannedFoodReview($input: AddScannedFoodReviewInput!) {
    addScannedFoodReview(input: $input)
  }
`;

export const addScannedFoodReviewMutation = async (variables: {
  input: AddScannedFoodReviewInput;
}) => {
  try {
    const response = await MUTATE({
      mutation: ADD_SCANNED_FOOD_REVIEW,
      variables,
    });
    return response;
  } catch (error) {
    console.error("Error adding add scanned review update:", error);
    throw error;
  }
};

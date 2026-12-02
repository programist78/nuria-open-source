import { QUERY } from "@/config/apollo";
import { gql } from "@apollo/client";

export type RegisteredActivityDetailType = {
  id: string;
  userId: string;
  type: string;
  durationMin: number;
  intensityLevel: string;
  calories: number;
  createdAt: string;
  updatedAt: string;
};

const GET_REGISTERED_ACTIVITY = gql`
  query GetRegisteredActivity($registeredActivityId: ID!) {
    getRegisteredActivity(registeredActivityId: $registeredActivityId) {
      id
      userId
      type
      durationMin
      intensityLevel
      calories
      createdAt
      updatedAt
    }
  }
`;

export interface GetRegisteredActivityResponseType {
  getRegisteredActivity: RegisteredActivityDetailType;
}

export const getRegisteredActivityQuery = async (variables: {
  registeredActivityId: string;
}) => {
  try {
    const response = await QUERY<GetRegisteredActivityResponseType>({
      query: GET_REGISTERED_ACTIVITY,
      variables,
      fetchPolicy: "no-cache",
    });
    return response;
  } catch (error) {
    console.error("Error fetching registered activity:", error);
    throw error;
  }
};


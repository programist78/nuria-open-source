import { gql } from "@apollo/client";
import { QUERY } from "@/config/apollo";

export type WeightStatisticType = {
  date: string;
  weightKg: number;
};

export type WeightDynamicType = {
  id: string;
  userId: string;
  startedWithWeightKg: number;
  goalWeightKg: number;
  currentWeightKg: number;
  weightStatistic: WeightStatisticType[];
};

const GET_WEIGHT_DYNAMIC = gql`
  query GetWeightDynamic {
    getWeightDynamic {
      id
      userId
      startedWithWeightKg
      goalWeightKg
      currentWeightKg
      weightStatistic {
        date
        weightKg
      }
    }
  }
`;

export interface GetWeightDynamicResponseType {
  getWeightDynamic: WeightDynamicType;
}

export const getWeightDynamicQuery = async () => {
  try {
    const response = await QUERY<GetWeightDynamicResponseType>({
      query: GET_WEIGHT_DYNAMIC,
      fetchPolicy: "no-cache",
    });
    return response;
  } catch (error) {
    console.error("Error fetching weight dynamic:", error);
    throw error;
  }
};


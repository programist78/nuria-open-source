import { QUERY } from "@/config/apollo";
import { gql } from "@apollo/client";

export type GetStatisticsByDateRangeInput = {
  startDate: string;
  endDate: string;
  offsetMin: number;
};

export type DayStatisticType = {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
};

export type CaloriesInfoType = {
  dailyNorm: number;
  left: number;
};

export type StatisticsByDateRangeType = {
  calories: CaloriesInfoType;
  days: DayStatisticType[];
};

const GET_STATISTICS_BY_DATE_RANGE = gql`
  query GetStatisticsByDateRange($input: GetStatisticsByDateRangeInput!) {
    getStatisticsByDateRange(input: $input) {
      calories {
        dailyNorm
        left
      }
      days {
        date
        calories
        protein
        carbs
        fats
      }
    }
  }
`;

export interface GetStatisticsByDateRangeResponseType {
  getStatisticsByDateRange: StatisticsByDateRangeType;
}

export const getStatisticsByDateRangeQuery = async (variables: {
  input: GetStatisticsByDateRangeInput;
}) => {
  try {
    const response = await QUERY<GetStatisticsByDateRangeResponseType>({
      query: GET_STATISTICS_BY_DATE_RANGE,
      variables,
      fetchPolicy: "no-cache",
    });
    return response;
  } catch (error) {
    console.error("Error fetching statistics by date range:", error);
    throw error;
  }
};

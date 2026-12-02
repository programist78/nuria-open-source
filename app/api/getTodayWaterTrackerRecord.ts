import { QUERY } from "@/config/apollo";
import { gql } from "@apollo/client";

export type GetTodayWaterTrackerRecordInput = {
  offsetMin: number;
};

export type TodayWaterTrackerRecordType = {
  id: string;
  userId: string;
  recordedMl: number;
  createdAt: string;
};

const GET_TODAY_WATER_TRACKER_RECORD = gql`
  query GetTodayWaterTrackerRecord($input: GetTodayWaterTrackerRecordInput!) {
    getTodayWaterTrackerRecord(input: $input) {
      id
      userId
      recordedMl
      createdAt
    }
  }
`;

export interface GetTodayWaterTrackerRecordResponseType {
  getTodayWaterTrackerRecord: TodayWaterTrackerRecordType;
}

export const getTodayWaterTrackerRecordQuery = async (variables: {
  input: GetTodayWaterTrackerRecordInput;
}) => {
  try {
    const response = await QUERY<GetTodayWaterTrackerRecordResponseType>({
      query: GET_TODAY_WATER_TRACKER_RECORD,
      variables,
      fetchPolicy: "no-cache",
    });
    return response;
  } catch (error) {
    console.error("Error fetching statistics by date range:", error);
    throw error;
  }
};

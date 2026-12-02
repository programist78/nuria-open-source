import { gql } from "@apollo/client";
import { MUTATE } from "../config/apollo";

export const CHANGE_WATER_TRACKER_RECORD = gql`
  mutation ChangeWaterTrackerRecord($input: ChangeWaterTrackerRecordInput!) {
    changeWaterTrackerRecord(input: $input)
  }
`;

export interface ChangeWaterTrackerRecordInput {
  input: {
    recordedMl: number;
    waterTrackerRecordId: string;
  };
}

export interface ChangeWaterTrackerRecordResponseType {
  changeWaterTrackerRecord: boolean;
}

export const changeWaterTrackerRecordMutation = (
  variables: ChangeWaterTrackerRecordInput
) =>
  MUTATE<ChangeWaterTrackerRecordResponseType, ChangeWaterTrackerRecordInput>({
    mutation: CHANGE_WATER_TRACKER_RECORD,
    variables,
    fetchPolicy: "no-cache",
  });

import { gql } from "@apollo/client";
import { MUTATE } from "../config/apollo";
import { WaterUnitEnum } from "./getWaterTrackerSettings";

export const CHANGE_WATER_TRACKER_SETTINGS = gql`
  mutation ChangeWaterTrackerSettings(
    $input: ChangeWaterTrackerSettingsInput!
  ) {
    changeWaterTrackerSettings(input: $input)
  }
`;

export interface ChangeWaterTrackerSettingsInput {
  input: {
    isWaterTrackerEnabled?: boolean;
    stepMl?: number;
    unitType?: WaterUnitEnum;
  };
}

export interface ChangeWaterTrackerSettingsResponseType {
  changeWaterTrackerSettings: boolean;
}

export const changeWaterTrackerSettingsMutation = (
  variables: ChangeWaterTrackerSettingsInput
) =>
  MUTATE<
    ChangeWaterTrackerSettingsResponseType,
    ChangeWaterTrackerSettingsInput
  >({
    mutation: CHANGE_WATER_TRACKER_SETTINGS,
    variables,
    fetchPolicy: "no-cache",
  });

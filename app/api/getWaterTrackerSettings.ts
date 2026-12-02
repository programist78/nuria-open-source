import { gql } from "@apollo/client";
import { QUERY } from "../config/apollo";

export const GET_WATER_TRACKER_SETTINGS = gql`
  query GetWaterTrackerSettings {
    getWaterTrackerSettings {
      id
      userId
      isWaterTrackerEnabled
      unitType
      stepMl
    }
  }
`;

export interface GetWaterTrackerSettingsResponseType {
  getWaterTrackerSettings: WaterTrackerSettingsType;
}

export interface WaterTrackerSettingsType {
  id: string;
  userId: string;
  isWaterTrackerEnabled: boolean;
  unitType: WaterUnitEnum;
  stepMl: number;
}

export enum WaterUnitEnum{
  FLUID_OUNCE = "FLUID_OUNCE",
  MILLILITER = "MILLILITER",
}

export const getWaterTrackerSettingsQuery = () =>
  QUERY<GetWaterTrackerSettingsResponseType>({
    query: GET_WATER_TRACKER_SETTINGS,
    fetchPolicy: "no-cache",
  });

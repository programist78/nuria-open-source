import { gql } from "@apollo/client";
import { MUTATE } from "../config/apollo";

export const SAVE_USER_INFO = gql`
  mutation SaveUserInfo($input: SaveUserInfoInput!) {
    saveUserInfo(input: $input)
  }
`;

export enum AccomplishmentEnum {
  EAT_AND_LIVE_HEALTHIER = "EAT_AND_LIVE_HEALTHIER",
  BOOST_ENERGY_AND_MOOD = "BOOST_ENERGY_AND_MOOD",
  STAY_MOTIVATED_AND_CONSISTENT = "STAY_MOTIVATED_AND_CONSISTENT",
  FEEL_BETTER_ABOUT_BODY = "FEEL_BETTER_ABOUT_BODY",
}

export enum StoppingYouEnum {
  LACK_CONSISTENCY = "LACK_CONSISTENCY",
  UNHEALTHY_EATING_HABITS = "UNHEALTHY_EATING_HABITS",
  LACK_SUPPORT = "LACK_SUPPORT",
  BUSY_SCHEDULE = "BUSY_SCHEDULE",
  LACK_MEAL_INSPIRATION = "LACK_MEAL_INSPIRATION",
}

export enum WhereDidYouHearAboutUsEnum {
  APP_STORE = "APP_STORE",
  INSTAGRAM = "INSTAGRAM",
  GOOGLE = "GOOGLE",
  YOUTUBE = "YOUTUBE",
  FRIENDS_OR_FAMILY = "FRIENDS_OR_FAMILY",
  X = "X",
  TIKTOK = "TIKTOK",
  OTHER = "OTHER",
}

export enum GenderEnum {
  MALE = "MALE",
  FEMALE = "FEMALE",
  OTHER = "OTHER",
}

export enum GoalEnum {
  LOSE_WEIGHT = "LOSE_WEIGHT",
  GAIN_WEIGHT = "GAIN_WEIGHT",
  MAINTAIN_WEIGHT = "MAINTAIN_WEIGHT",
}

export enum HowManyWorkoutsEnum {
  ZERO_TWO = "ZERO_TWO",
  THREE_FIVE = "THREE_FIVE",
  SIX_PLUS = "SIX_PLUS",
}

export enum SpecificDietEnum {
  CLASSIC = "CLASSIC",
  PESCETARIAN = "PESCETARIAN",
  VEGETARIAN = "VEGETARIAN",
  VEGAN = "VEGAN",
  KETO = "KETO",
  LOW_CARB = "LOW_CARB",
  MEDITERRANEAN = "MEDITERRANEAN",
}
export type UnitSystemUpperCaseType = "METRIC" | "IMPERIAL"

export interface SaveUserInfoInputType {
  input: {
    accomplishment?: AccomplishmentEnum;
    bornDate?: string;
    gender?: GenderEnum;
    goal?: GoalEnum;
    goalWeightInKg?: number;
    heightInCm?: number;
    howManyWorkouts?: HowManyWorkoutsEnum;
    specificDiet?: SpecificDietEnum;
    speedPerWeek?: number;
    stoppingYou?: StoppingYouEnum;
    weightInKg?: number;
    whereDidYouHearAboutUs?: WhereDidYouHearAboutUsEnum;
    unitSystem?: UnitSystemUpperCaseType;
  };
}

export interface SaveUserInfoResponseType {
  saveUserInfo: boolean;
}

export const saveUserInfoMutation = (variables: SaveUserInfoInputType) =>
  MUTATE<SaveUserInfoResponseType, SaveUserInfoInputType>({
    mutation: SAVE_USER_INFO,
    variables,
    fetchPolicy: "no-cache",
  });

import { gql } from "@apollo/client";
import { MUTATE } from "../config/apollo";
import {
  GenderEnum,
  GoalEnum,
  HowManyWorkoutsEnum,
  SpecificDietEnum,
  AccomplishmentEnum,
  StoppingYouEnum,
  WhereDidYouHearAboutUsEnum,
} from "./saveUserInfo";

export const CHANGE_USER_INFO = gql`
  mutation ChangeUserInfo($input: ChangeUserInfoInput!) {
    changeUserInfo(input: $input)
  }
`;

export interface ChangeUserInfoInput {
  input: {
    accomplishment?: AccomplishmentEnum | null;
    bornDate?: string | null;
    gender?: GenderEnum | null;
    goal?: GoalEnum | null;
    goalWeightInKg?: number | null;
    heightInCm?: number | null;
    howManyWorkouts?: HowManyWorkoutsEnum | null;
    specificDiet?: SpecificDietEnum | null;
    stoppingYou?: StoppingYouEnum | null;
    speedPerWeek?: number | null;
    weightInKg?: number | null;
    whereDidYouHearAboutUs?: WhereDidYouHearAboutUsEnum | null;
    referralCode?: string | null;
    voiceModeLang?: string | null;
  };
}

export interface ChangeUserInfoResponseType {
  changeUserInfo: boolean;
}

export const changeUserInfoMutation = (variables: ChangeUserInfoInput) =>
  MUTATE<ChangeUserInfoResponseType, ChangeUserInfoInput>({
    mutation: CHANGE_USER_INFO,
    variables,
    fetchPolicy: "no-cache",
  });

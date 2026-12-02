import { gql } from "@apollo/client";
import { QUERY } from "../config/apollo";
import {
  GenderEnum,
  GoalEnum,
  HowManyWorkoutsEnum,
  SpecificDietEnum,
  AccomplishmentEnum,
  StoppingYouEnum,
  WhereDidYouHearAboutUsEnum,
} from "./saveUserInfo";

export const GET_USER_INFO = gql`
  query GetUserInfo {
    getUserInfo {
      id
      userId
      gender
      howManyWorkouts
      whereDidYouHearAboutUs
      heightInCm
      weightInKg
      bornDate
      goal
      goalWeightInKg
      speedPerWeek
      stoppingYou
      specificDiet
      accomplishment
      referralCode
      voiceModeLang
    }
  }
`;

export interface UserInfoType {
  id: string;
  userId: string;
  gender: GenderEnum;
  howManyWorkouts: HowManyWorkoutsEnum;
  whereDidYouHearAboutUs: WhereDidYouHearAboutUsEnum;
  heightInCm: number;
  weightInKg: number;
  bornDate: string;
  goal: GoalEnum;
  goalWeightInKg: number;
  speedPerWeek: number;
  stoppingYou: StoppingYouEnum;
  specificDiet: SpecificDietEnum;
  accomplishment: AccomplishmentEnum;
  voiceModeLang: string | null;
  referralCode?: string | null;
}

export interface GetUserInfoResponseType {
  getUserInfo: UserInfoType;
}

export const getUserInfoQuery = () =>
  QUERY<GetUserInfoResponseType>({
    query: GET_USER_INFO,
    fetchPolicy: "no-cache",
  });

import { MUTATE } from "@/config/apollo";
import { gql } from "@apollo/client";

export type CreateRegisteredActivityInput = {
  type: string;
  durationMin: number;
  intensityLevel: string;
  calories: number;
  createdAt: string;
};

export enum ActivityEnum {
  RUNNING = "RUNNING",
  WALKING = "WALKING",
  CYCLING = "CYCLING",
  INDOOR_CYCLING = "INDOOR_CYCLING",
  SWIMMING = "SWIMMING",
  YOGA = "YOGA",
  PILATES = "PILATES",
  STRETCHING = "STRETCHING",
  GYM_WORKOUT = "GYM_WORKOUT",
  DANCING = "DANCING",
  HIKING = "HIKING",
  FOOTBALL_SOCCER = "FOOTBALL_SOCCER",
  BASKETBALL = "BASKETBALL",
  TENNIS = "TENNIS",
  BADMINTON = "BADMINTON",
  VOLLEYBALL = "VOLLEYBALL",
}

export type RegisteredActivityType = {
  id: string;
  userId: string;
  type: ActivityEnum;
  durationMin: number;
  intensityLevel: string;
  calories: number;
  createdAt: string;
  updatedAt: string;
};

const CREATE_REGISTERED_ACTIVITY = gql`
  mutation CreateRegisteredActivity($input: CreateRegisteredActivityInput!) {
    createRegisteredActivity(input: $input) {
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

export interface CreateRegisteredActivityResponseType {
  createRegisteredActivity: RegisteredActivityType;
}

export const createRegisteredActivityMutation = async (variables: {
  input: CreateRegisteredActivityInput;
}) => {
  try {
    const response = await MUTATE<CreateRegisteredActivityResponseType>({
      mutation: CREATE_REGISTERED_ACTIVITY,
      variables,
    });
    return response;
  } catch (error) {
    console.error("Error creating registered activity:", error);
    throw error;
  }
};

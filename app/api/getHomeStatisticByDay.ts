import { QUERY } from "@/config/apollo";
import { gql } from "@apollo/client";

export type GetHomeStatisticByDayInput = {
  dateDay: string;
  offsetMin: number;
};

export type NutrientInfoType = {
  dailyNorm: number;
  left: number;
};

export type IngredientType = {
  title: string;
  calories: number;
  portion: string;
};

export type ReviewType = {
  addedAt: string;
  feedback: string;
  stars: number;
};

export type ScannedFoodType = {
  id: string;
  userId: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  status: string;
  scanningError: string | null;
  title: string;
  portions: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  fiberG: number;
  sugarG: number;
  sodiumMg: number;
  healthScore: number;
  grams?: number | null;
  ingredients: IngredientType[];
  review?: ReviewType;
};

export type BarcodedFoodType = {
  id: string;
  userId: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  status: string;
  scanningError: string | null;
  title: string;
  grams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  fiberG: number;
  sugarG: number;
  sodiumMg: number;
  healthScore: number;
  review?: ReviewType;
};

export type RegisteredActivityType = {
  id: string;
  userId: string;
  type: string;
  durationMin: number;
  intensityLevel: string;
  calories: number;
  createdAt: string;
  updatedAt: string;
};

export type HomeStatisticByDayType = {
  calories: NutrientInfoType;
  protein: NutrientInfoType;
  carbs: NutrientInfoType;
  fats: NutrientInfoType;
  fiber: NutrientInfoType;
  sugar: NutrientInfoType;
  sodium: NutrientInfoType;
  healthScore: number;
  scannedFoods: ScannedFoodType[];
  barcodedFoods: BarcodedFoodType[];
  registeredActivities: RegisteredActivityType[];
};

const GET_HOME_STATISTIC_BY_DAY = gql`
  query GetHomeStatisticByDay($input: GetHomeStatisticByDayInput!) {
    getHomeStatisticByDay(input: $input) {
      calories {
        dailyNorm
        left
      }
      protein {
        dailyNorm
        left
      }
      carbs {
        dailyNorm
        left
      }
      fats {
        dailyNorm
        left
      }
      fiber {
        dailyNorm
        left
      }
      sugar {
        dailyNorm
        left
      }
      sodium {
        dailyNorm
        left
      }
      healthScore
      scannedFoods {
        id
        userId
        imageUrl
        createdAt
        updatedAt
        status
        scanningError
        title
        grams
        portions
        calories
        proteinG
        carbsG
        fatsG
        fiberG
        sugarG
        sodiumMg
        healthScore
        ingredients {
          title
          calories
          portion
        }
        review {
          addedAt
          feedback
          stars
        }
      }
      barcodedFoods {
        id
        userId
        imageUrl
        createdAt
        updatedAt
        status
        scanningError
        title
        grams
        calories
        proteinG
        carbsG
        fatsG
        fiberG
        sugarG
        sodiumMg
        healthScore
        review {
          addedAt
          feedback
          stars
        }
      }
      registeredActivities {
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
  }
`;

export interface GetHomeStatisticByDayResponseType {
  getHomeStatisticByDay: HomeStatisticByDayType;
}

export const getHomeStatisticByDayQuery = async (variables: {
  input: GetHomeStatisticByDayInput;
}) => {
  try {
    const response = await QUERY<GetHomeStatisticByDayResponseType>({
      query: GET_HOME_STATISTIC_BY_DAY,
      variables,
      fetchPolicy: "no-cache",
    });
    return response;
  } catch (error) {
    console.error("Error fetching home statistic by day:", error);
    throw error;
  }
};

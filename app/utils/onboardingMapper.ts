import { OnboardingData } from "@/types/onboarding";
import {
  GenderEnum,
  GoalEnum,
  HowManyWorkoutsEnum,
  SpecificDietEnum,
  AccomplishmentEnum,
  StoppingYouEnum,
  WhereDidYouHearAboutUsEnum,
  UnitSystemUpperCaseType,
} from "@/api/saveUserInfo";

export const mapGenderToEnum = (gender?: string): GenderEnum | undefined => {
  switch (gender) {
    case "male":
      return GenderEnum.MALE;
    case "female":
      return GenderEnum.FEMALE;
    case "other":
      return GenderEnum.OTHER;
    default:
      return undefined;
  }
};

export const mapGoalToEnum = (goal?: string): GoalEnum | undefined => {
  switch (goal) {
    case "lose":
      return GoalEnum.LOSE_WEIGHT;
    case "gain":
      return GoalEnum.GAIN_WEIGHT;
    case "maintain":
      return GoalEnum.MAINTAIN_WEIGHT;
    default:
      return undefined;
  }
};

export const mapWorkoutFrequencyToEnum = (
  frequency?: string
): HowManyWorkoutsEnum | undefined => {
  switch (frequency) {
    case "0-2":
      return HowManyWorkoutsEnum.ZERO_TWO;
    case "3-5":
      return HowManyWorkoutsEnum.THREE_FIVE;
    case "6+":
      return HowManyWorkoutsEnum.SIX_PLUS;
    default:
      return undefined;
  }
};

export const mapDietToEnum = (diet?: string): SpecificDietEnum | undefined => {
  switch (diet) {
    case "classic":
      return SpecificDietEnum.CLASSIC;
    case "pescatarian":
      return SpecificDietEnum.PESCETARIAN;
    case "vegetarian":
      return SpecificDietEnum.VEGETARIAN;
    case "vegan":
      return SpecificDietEnum.VEGAN;
    case "keto":
      return SpecificDietEnum.KETO;
    case "low-carb":
      return SpecificDietEnum.LOW_CARB;
    case "mediterranean":
      return SpecificDietEnum.MEDITERRANEAN;
    default:
      return undefined;
  }
};

export const mapAccomplishmentToEnum = (
  accomplishment?: string
): AccomplishmentEnum | undefined => {
  switch (accomplishment) {
    case "healthy_living":
      return AccomplishmentEnum.EAT_AND_LIVE_HEALTHIER;
    case "energy_mood":
      return AccomplishmentEnum.BOOST_ENERGY_AND_MOOD;
    case "motivation":
      return AccomplishmentEnum.STAY_MOTIVATED_AND_CONSISTENT;
    case "body_confidence":
      return AccomplishmentEnum.FEEL_BETTER_ABOUT_BODY;
    default:
      return undefined;
  }
};

export const mapObstacleToEnum = (
  obstacle?: string
): StoppingYouEnum | undefined => {
  switch (obstacle) {
    case "consistency":
      return StoppingYouEnum.LACK_CONSISTENCY;
    case "eating_habits":
      return StoppingYouEnum.UNHEALTHY_EATING_HABITS;
    case "support":
      return StoppingYouEnum.LACK_SUPPORT;
    case "schedule":
      return StoppingYouEnum.BUSY_SCHEDULE;
    case "inspiration":
      return StoppingYouEnum.LACK_MEAL_INSPIRATION;
    default:
      return undefined;
  }
};

export const mapReferralToEnum = (
  referral?: string
): WhereDidYouHearAboutUsEnum | undefined => {
  switch (referral) {
    case "app_store":
      return WhereDidYouHearAboutUsEnum.APP_STORE;
    case "instagram":
      return WhereDidYouHearAboutUsEnum.INSTAGRAM;
    case "google":
      return WhereDidYouHearAboutUsEnum.GOOGLE;
    case "youtube":
      return WhereDidYouHearAboutUsEnum.YOUTUBE;
    case "friend":
      return WhereDidYouHearAboutUsEnum.FRIENDS_OR_FAMILY;
    case "x":
      return WhereDidYouHearAboutUsEnum.X;
    case "tiktok":
      return WhereDidYouHearAboutUsEnum.TIKTOK;
    case "other":
      return WhereDidYouHearAboutUsEnum.OTHER;
    default:
      return undefined;
  }
};

export const mapOnboardingDataToUserInfo = (data: OnboardingData) => {
  return {
    accomplishment: mapAccomplishmentToEnum(data.accomplishment),
    bornDate: data.birthDate?.toISOString(),
    gender: mapGenderToEnum(data.gender),
    goal: mapGoalToEnum(data.goal),
    goalWeightInKg: data.goalWeightKg,
    heightInCm: data.heightCm,
    howManyWorkouts: mapWorkoutFrequencyToEnum(data.workoutFrequency),
    specificDiet: mapDietToEnum(data.diet),
    speedPerWeek: data.speedPerWeek,
    stoppingYou: mapObstacleToEnum(data.obstacle),
    weightInKg: data.weightKg,
    whereDidYouHearAboutUs: mapReferralToEnum(data.referralSource),
    unitSystem: data.unitSystem.toUpperCase() as UnitSystemUpperCaseType,
  };
};

export const mapOnboardingDataToRecommendationsInput = (
  data: OnboardingData
) => {
  return {
    bornDate: data.birthDate?.toISOString(),
    gender: mapGenderToEnum(data.gender),
    goal: mapGoalToEnum(data.goal),
    goalWeightInKg: data.goalWeightKg,
    heightInCm: data.heightCm,
    howManyWorkouts: mapWorkoutFrequencyToEnum(data.workoutFrequency),
    specificDiet: mapDietToEnum(data.diet),
    speedPerWeek: data.speedPerWeek,
    weightInKg: data.weightKg,
  };
};

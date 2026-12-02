import { KeysType, ValueByKeysType } from "@/types/routes";

export const ROUTES = {
  // main
  getStarted: "/get-started",
  home: "/home",

  // auth
  signIn: "/sign-in",

  // getStarted

  // onboarding
  onboarding: "/onboarding",
  onboardingGender: "/onboarding/gender",
  onboardingBirthdate: "/onboarding/birthdate",
  onboardingHeightWeight: "/onboarding/height-weight",
  onboardingGoal: "/onboarding/goal",
  onboardingDesiredWeight: "/onboarding/desired-weight",
  onboardingRealisticTarget: "/onboarding/realistic-target",
  onboardingGoalSpeed: "/onboarding/goal-speed",
  onboardingComparison: "/onboarding/comparison",
  onboardingWorkouts: "/onboarding/workouts",
  onboardingDiet: "/onboarding/diet",
  onboardingCaloriesBack: "/onboarding/calories-back",
  onboardingObstacle: "/onboarding/obstacle",
  onboardingRating: "/onboarding/rating",
  onboardingTrust: "/onboarding/trust",
  onboardingSaveProgress: "/onboarding/save-progress",
  onboardingLongTermResults: "/onboarding/long-term-results",
  onboardingNotifications: "/onboarding/notifications",
  onboardingAppleHealth: "/onboarding/apple-health",
  onboardingAccomplishment: "/onboarding/accomplishment",
  onboardingRollover: "/onboarding/rollover",
  onboardingGenerating: "/onboarding/generating",
  onboardingCongratulations: "/onboarding/congratulations",
  onboardingAllDone: "/onboarding/all-done",
  onboardingCommitment: "/onboarding/commitment",
  onboardingPaywall: "/onboarding/paywall?from=home",
  onboardingSpinWheel: "/onboarding/spin-wheel",
  onboardingOneTimeOffer: "/onboarding/one-time-offer",
} as const;

export type RouteKeyType = KeysType<typeof ROUTES>;
export type RouteType = ValueByKeysType<typeof ROUTES, RouteKeyType>;

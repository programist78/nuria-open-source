export type Gender = 'male' | 'female' | 'other';
export type WorkoutFrequency = '0-2' | '3-5' | '6+';
export type ReferralSource = 'app_store' | 'instagram' | 'google' | 'youtube' | 'friend' | 'x' | 'tiktok' | 'other';
export type Goal = 'lose' | 'maintain' | 'gain';
export type Obstacle = 'consistency' | 'eating_habits' | 'support' | 'schedule' | 'inspiration';
export type Diet = 'classic' | 'pescatarian' | 'vegetarian' | 'vegan' | 'keto' | 'paleo' | 'intermittent' | 'low-carb' | 'mediterranean';
export type Accomplishment = 'healthy_living' | 'energy_mood' | 'motivation' | 'body_confidence';
export type UnitSystem = 'imperial' | 'metric';

export interface OnboardingData {
  gender?: Gender;
  workoutFrequency?: WorkoutFrequency;
  referralSource?: ReferralSource;
  referralCode?: string
  heightCm?: number;
  weightKg?: number;
  goalWeightKg?: number;
  speedPerWeek?: number;
  unitSystem: UnitSystem;
  birthDate?: Date;
  goal?: Goal;
  obstacle?: Obstacle;
  diet?: Diet;
  accomplishment?: Accomplishment;
  connectAppleHealth?: boolean;
  addCaloriesBack?: boolean;
  rolloverCalories?: boolean;
  allowNotifications?: boolean;
  currentStep: number;
}

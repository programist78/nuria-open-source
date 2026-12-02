import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { OnboardingData } from "@/types/onboarding";

export const STORAGE_KEY = "@mealion_onboarding";
const TOTAL_STEPS = 15;
const TOTAL_STEPS_FOR_MAINTAIN = 11;

const initialData: OnboardingData = {
  unitSystem: "metric",
  currentStep: 0,
};

const getTotalSteps = (goal?: string): number => {
  if (goal === "maintain") {
    return TOTAL_STEPS_FOR_MAINTAIN;
  }

  return TOTAL_STEPS;
};

interface OnboardingState {
  data: OnboardingData;
  isLoading: boolean;
  progress: number;
  totalSteps: number;
  // Actions
  loadData: () => Promise<void>;
  updateData: (updates: Partial<OnboardingData>) => Promise<void>;
  nextStep: () => void;
  previousStep: () => void;
  resetOnboarding: () => Promise<void>;
}

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  data: initialData,
  isLoading: true,
  progress: 0,
  totalSteps: TOTAL_STEPS,

  loadData: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      console.log("stored", stored);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.birthDate) {
          parsed.birthDate = new Date(parsed.birthDate);
          parsed.currentStep = 0;
        }
        const totalSteps = getTotalSteps(parsed.goal);
        set({
          data: parsed,
          isLoading: false,
          progress: parsed.currentStep / totalSteps,
          totalSteps,
        });
      } else {
        set({ isLoading: false, progress: 0 });
      }
    } catch (error) {
      console.error("Failed to load onboarding data:", error);
      set({ isLoading: false });
    }
  },

  updateData: async (updates: Partial<OnboardingData>) => {
    const currentData = get().data;
    const newData = { ...currentData, ...updates };
    const totalSteps = getTotalSteps(newData.goal);

    set({
      data: newData,
      progress: newData.currentStep / totalSteps,
      totalSteps,
    });

    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
    } catch (error) {
      console.error("Failed to save onboarding data:", error);
    }
  },

  nextStep: () => {
    const { data, updateData } = get();
    const totalSteps = getTotalSteps(data.goal);
    const newStep = Math.min(data.currentStep + 1, totalSteps);
    console.log('newStep', newStep)
    updateData({ currentStep: newStep });
  },

  previousStep: () => {
    const { data, updateData } = get();
    const newStep = Math.max(data.currentStep - 1, 0);
    updateData({ currentStep: newStep });
  },

  resetOnboarding: async () => {
    set({
      data: initialData,
      progress: 0,
      totalSteps: TOTAL_STEPS,
    });
  },
}));

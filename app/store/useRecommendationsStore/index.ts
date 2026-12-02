import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { DailyRecommendationsType } from "@/api/getAppropriateDailyRecommendations";

const STORAGE_KEY = "Recommendations";

interface RecommendationsState {
  recommendations: DailyRecommendationsType | null;
  isLoading: boolean;
  setRecommendations: (data: DailyRecommendationsType) => Promise<void>;
  loadRecommendations: () => Promise<void>;
  clearRecommendations: () => Promise<void>;
}

export const useRecommendationsStore = create<RecommendationsState>((set, get) => ({
  recommendations: null,
  isLoading: true,

  loadRecommendations: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        set({
          recommendations: parsed,
          isLoading: false,
        });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error("Failed to load recommendations:", error);
      set({ isLoading: false });
    }
  },

  setRecommendations: async (data: DailyRecommendationsType) => {
    set({ recommendations: data });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error("Failed to save recommendations:", error);
    }
  },

  clearRecommendations: async () => {
    set({ recommendations: null });
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error("Failed to clear recommendations:", error);
    }
  },
}));


import { create } from "zustand";
import { ScannedFoodType } from "@/api/getHomeStatisticByDay";
import { ScannedFoodDetailType } from "@/api/getScannedFood";

interface ScannedFoodStore {
  scannedFoods: Map<string, ScannedFoodDetailType>;
  setScannedFood: (id: string, food: ScannedFoodDetailType) => void;
  getScannedFood: (id: string) => ScannedFoodDetailType | undefined;
  clearScannedFoods: () => void;

  // For setting from home page data
  setScannedFoodFromHome: (food: ScannedFoodType) => void;
}

export const useScannedFoodStore = create<ScannedFoodStore>((set, get) => ({
  scannedFoods: new Map(),

  setScannedFood: (id, food) =>
    set((state) => {
      const newFoods = new Map(state.scannedFoods);
      newFoods.set(id, food);
      return { scannedFoods: newFoods };
    }),

  getScannedFood: (id) => {
    return get().scannedFoods.get(id);
  },

  clearScannedFoods: () => set({ scannedFoods: new Map() }),

  setScannedFoodFromHome: (food) => {
    const detailFood: ScannedFoodDetailType = {
      id: food.id,
      userId: food.userId,
      imageUrl: food.imageUrl,
      createdAt: food.createdAt,
      updatedAt: food.updatedAt,
      status: food.status,
      scanningError: food.scanningError,
      title: food.title,
      portions: food.portions,
      calories: food.calories,
      proteinG: food.proteinG,
      carbsG: food.carbsG,
      fatsG: food.fatsG,
      fiberG: food.fiberG,
      sugarG: food.sugarG,
      sodiumMg: food.sodiumMg,
      healthScore: food.healthScore,
      ingredients: food.ingredients,
      review: food.review || undefined,
      grams: food.grams,
    };

    get().setScannedFood(food.id, detailFood);
  },
}));

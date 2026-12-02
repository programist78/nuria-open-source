import { create } from "zustand";
import { BarcodedFoodType } from "@/api/getHomeStatisticByDay";
import { BarcodedFoodDetailType } from "@/api/getBarcodedFood";

interface BarcodedFoodStore {
  barcodedFoods: Map<string, BarcodedFoodDetailType>;
  setBarcodedFood: (id: string, food: BarcodedFoodDetailType) => void;
  getBarcodedFood: (id: string) => BarcodedFoodDetailType | undefined;
  clearBarcodedFoods: () => void;

  // For setting from home page data
  setBarcodedFoodFromHome: (food: BarcodedFoodType) => void;
}

export const useBarcodedFoodStore = create<BarcodedFoodStore>((set, get) => ({
  barcodedFoods: new Map(),

  setBarcodedFood: (id, food) =>
    set((state) => {
      const newFoods = new Map(state.barcodedFoods);
      newFoods.set(id, food);
      return { barcodedFoods: newFoods };
    }),

  getBarcodedFood: (id) => {
    return get().barcodedFoods.get(id);
  },

  clearBarcodedFoods: () => set({ barcodedFoods: new Map() }),

  setBarcodedFoodFromHome: (food) => {
    const detailFood: BarcodedFoodDetailType = {
      id: food.id,
      userId: food.userId,
      imageUrl: food.imageUrl,
      createdAt: food.createdAt,
      updatedAt: food.updatedAt,
      status: food.status,
      scanningError: food.scanningError,
      title: food.title,
      grams: food.grams,
      calories: food.calories,
      proteinG: food.proteinG,
      carbsG: food.carbsG,
      fatsG: food.fatsG,
      fiberG: food.fiberG,
      sugarG: food.sugarG,
      sodiumMg: food.sodiumMg,
      healthScore: food.healthScore,
      ingredients: [],
    };

    get().setBarcodedFood(food.id, detailFood);
  },
}));

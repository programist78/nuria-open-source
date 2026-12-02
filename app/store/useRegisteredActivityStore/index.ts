import { create } from "zustand";
import { RegisteredActivityType } from "@/api/getHomeStatisticByDay";
import { RegisteredActivityDetailType } from "@/api/getRegisteredActivity";

interface RegisteredActivityStore {
  registeredActivities: Map<string, RegisteredActivityDetailType>;
  setRegisteredActivity: (
    id: string,
    activity: RegisteredActivityDetailType
  ) => void;
  getRegisteredActivity: (id: string) => RegisteredActivityDetailType | undefined;
  clearRegisteredActivities: () => void;

  // For setting from home page data
  setRegisteredActivityFromHome: (activity: RegisteredActivityType) => void;
}

export const useRegisteredActivityStore = create<RegisteredActivityStore>(
  (set, get) => ({
    registeredActivities: new Map(),

    setRegisteredActivity: (id, activity) =>
      set((state) => {
        const newActivities = new Map(state.registeredActivities);
        newActivities.set(id, activity);
        return { registeredActivities: newActivities };
      }),

    getRegisteredActivity: (id) => {
      return get().registeredActivities.get(id);
    },

    clearRegisteredActivities: () => set({ registeredActivities: new Map() }),

    setRegisteredActivityFromHome: (activity) => {
      const detailActivity: RegisteredActivityDetailType = {
        id: activity.id,
        userId: activity.userId,
        type: activity.type,
        durationMin: activity.durationMin,
        intensityLevel: activity.intensityLevel,
        calories: activity.calories,
        createdAt: activity.createdAt,
        updatedAt: activity.updatedAt,
      };

      get().setRegisteredActivity(activity.id, detailActivity);
    },
  })
);


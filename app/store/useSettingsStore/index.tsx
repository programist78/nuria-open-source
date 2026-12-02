import {
  getTodayWaterTrackerRecordQuery,
  TodayWaterTrackerRecordType,
} from "@/api/getTodayWaterTrackerRecord";
import {
  getWaterTrackerSettingsQuery,
  WaterTrackerSettingsType,
} from "@/api/getWaterTrackerSettings";
import { changeWaterTrackerRecordMutation } from "@/api/changeWaterTrackerRecord";
import { changeWaterTrackerSettingsMutation } from "@/api/changeWaterTrackerSettings";
import { WaterUnitEnum } from "@/api/getWaterTrackerSettings";
import { create } from "zustand";

interface UseSettingsStoreType {
  waterTrackerSettings: WaterTrackerSettingsType | null;
  waterTrackerRecord: TodayWaterTrackerRecordType | null;
  caloriesSettings: {
    previousCalories: number;
    newCalories: number;
  };
  showUpdateCaloriesModal: boolean;


  getwaterTrackerSettings: () => void;
  getTodayWaterTrackerRecord: () => void;
  updateWaterTrackerRecord: (recordedMl: number) => Promise<void>;
  updateWaterTrackerSettings: (updates: {
    isWaterTrackerEnabled?: boolean;
    stepMl?: number;
    unitType?: WaterUnitEnum;
  }) => Promise<void>;
}

export const useSettingsStore = create<UseSettingsStoreType>()((set, get) => ({
  notifications: [],
  waterTrackerSettings: null,
  waterTrackerRecord: null,
  caloriesSettings: {
    previousCalories: 0,
    newCalories: 0,
  },
  showUpdateCaloriesModal: false,

  getwaterTrackerSettings: async () => {
    try {
      const { data } = await getWaterTrackerSettingsQuery();

      if (data && data.getWaterTrackerSettings) {
        console.log("data from water tracker", JSON.stringify(data, null, 2));
        set({
          waterTrackerSettings: data.getWaterTrackerSettings,
        });
      }
    } catch (error) {
      console.log("erro with water tracker", error);
    }
  },
  getTodayWaterTrackerRecord: async () => {
    try {
      const offsetMin = -new Date().getTimezoneOffset();

      const { data } = await getTodayWaterTrackerRecordQuery({
        input: {
          offsetMin,
        },
      });

      if (data && data.getTodayWaterTrackerRecord) {
        console.log("data from water tracker", JSON.stringify(data, null, 2));
        set({
          waterTrackerRecord: data.getTodayWaterTrackerRecord,
        });
      }
    } catch (error) {
      console.log("erro with water tracker record", error);
    }
  },
  updateWaterTrackerRecord: async (recordedMl: number) => {
    const currentRecord = get().waterTrackerRecord;
    if (!currentRecord) {
      throw new Error("Water tracker record not found");
    }

    const previousRecordedMl = currentRecord.recordedMl;

    set({
      waterTrackerRecord: {
        ...currentRecord,
        recordedMl,
      },
    });

    try {
      const response = await changeWaterTrackerRecordMutation({
        input: {
          recordedMl,
          waterTrackerRecordId: currentRecord.id,
        },
      });
      console.log(
        "response from changeWaterTrackerRecordMutation",
        JSON.stringify(response, null, 2)
      );
    } catch (error) {
      console.error("Error updating water tracker record:", error);
      // Rollback on error
      set({
        waterTrackerRecord: {
          ...currentRecord,
          recordedMl: previousRecordedMl,
        },
      });
      throw error;
    }
  },
  updateWaterTrackerSettings: async (updates: {
    isWaterTrackerEnabled?: boolean;
    stepMl?: number;
    unitType?: WaterUnitEnum;
  }) => {
    const currentSettings = get().waterTrackerSettings;
    if (!currentSettings) {
      throw new Error("Water tracker settings not found");
    }

    const previousSettings = { ...currentSettings };

    // Build input object with only provided updates
    const input: {
      isWaterTrackerEnabled?: boolean;
      stepMl?: number;
      unitType?: WaterUnitEnum;
    } = {};

    if (updates.isWaterTrackerEnabled !== undefined) {
      input.isWaterTrackerEnabled = updates.isWaterTrackerEnabled;
    }
    if (updates.stepMl !== undefined) {
      input.stepMl = updates.stepMl;
    }
    if (updates.unitType !== undefined) {
      input.unitType = updates.unitType;
    }

    // Optimistically update the state
    set({
      waterTrackerSettings: {
        ...currentSettings,
        ...updates,
      },
    });

    try {
      const response = await changeWaterTrackerSettingsMutation({
        input,
      });
      console.log(
        "response from changeWaterTrackerSettingsMutation",
        JSON.stringify(response, null, 2)
      );
    } catch (error) {
      console.error("Error updating water tracker settings:", error);
      // Rollback on error
      set({
        waterTrackerSettings: previousSettings,
      });
      throw error;
    }
  }
}));

export const toggleUpdateCaloriesModal = (showUpdateCaloriesModal: boolean) => {
  useSettingsStore.setState({ showUpdateCaloriesModal });
};

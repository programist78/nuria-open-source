import { getNewCaloriesRecommendationsQuery } from "@/api/getNewCaloriesRecommendations";
import {
  toggleUpdateCaloriesModal,
  useSettingsStore,
} from "@/store/useSettingsStore";

export async function fetchCaloriesAndOpenModal({
  currentWeight,
  previousWeight,
}: {
  currentWeight: number;
  previousWeight: number;
}) {
  try {
    const { data } = await getNewCaloriesRecommendationsQuery({
      input: {
        currentWeight,
        previousWeight,
      },
    });

    useSettingsStore.setState({
      caloriesSettings: {
        previousCalories:
          data?.getNewCaloriesRecommendations.previousCalories ?? 0,
        newCalories: data?.getNewCaloriesRecommendations.newCalories ?? 0,
      },
    });

    toggleUpdateCaloriesModal(true);
  } catch (error) {
    console.error("error while getGetNewCaloriesRecommendationsQuery", error);
  }
}

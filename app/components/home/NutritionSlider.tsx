import { View, StyleSheet, ScrollView, Dimensions } from "react-native";
import Colors from "@/constants/colors";
import WaterCard from "./WaterCard";
import CaloriesCard from "./CaloriesCard";
import MacrosRow from "./MacrosRow";
import HealthScoreCard from "../HealthScoreCard";
import { useSettingsStore } from "@/store/useSettingsStore";

const { width } = Dimensions.get("window");

export interface Macro {
  name: string;
  value: number;
  goal: number;
  unit: string;
  svg: string;
  color: string;
  status: string;
}

interface NutritionSliderProps {
  caloriesLeft: number;
  caloriesGoal: number;
  caloriesProgress: number;
  macros: Macro[];
  micronutrients: Macro[];
  healthScore: number;
  healthScoreMax: number;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export default function NutritionSlider({
  caloriesLeft,
  caloriesGoal,
  caloriesProgress,
  macros,
  micronutrients,
  healthScore,
  healthScoreMax,
  currentPage,
  onPageChange,
}: NutritionSliderProps) {
  const waterTrackerSettings = useSettingsStore(
    (state) => state.waterTrackerSettings
  );

  return (
    <>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const page = Math.round(
            e.nativeEvent.contentOffset.x /
              e.nativeEvent.layoutMeasurement.width
          );
          onPageChange(page);
        }}
        style={styles.slider}
      >
        <View style={[styles.page, { width }]}>
          <CaloriesCard
            caloriesLeft={caloriesLeft}
            caloriesGoal={caloriesGoal}
            progress={caloriesProgress}
          />
          {waterTrackerSettings?.isWaterTrackerEnabled && <WaterCard />}
          <MacrosRow macros={macros} />
        </View>

        <View style={[styles.page, { width }]}>
          <MacrosRow macros={micronutrients} />
          <HealthScoreCard score={healthScore} maxScore={healthScoreMax} />
        </View>
      </ScrollView>

      <View style={styles.paginationDots}>
        <View style={[styles.dot, currentPage === 0 && styles.dotActive]} />
        <View style={[styles.dot, currentPage === 1 && styles.dotActive]} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  slider: {
    flexGrow: 0,
  },
  page: {
    paddingTop: 0,
  },
  caloriesCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    marginHorizontal: 24,
    marginBottom: 24,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  caloriesLeft: {
    flex: 1,
  },
  caloriesNumber: {
    fontSize: 40,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  caloriesLabel: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  caloriesProgress: {
    marginLeft: 16,
  },
  progressCenter: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  macrosRow: {
    flexDirection: "row",
    paddingHorizontal: 24,
    marginBottom: 32,
    gap: 12,
  },
  paginationDots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingTop: 4,
    paddingBottom: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#E0E0E0",
  },
  dotActive: {
    backgroundColor: "#000",
    width: 24,
  },
});

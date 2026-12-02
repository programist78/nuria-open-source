import { View, StyleSheet, ScrollView } from "react-native";
import CaloriesCard from "./CaloriesCard";
import MacrosGrid from "./MacrosGrid";
import MicronutrientsGrid from "./MicronutrientsGrid";
import HealthScoreCard from "./HealthScoreCard";
import { Dimensions } from "react-native";
import colors from "@/constants/colors";

const { width } = Dimensions.get("window");

interface NutritionSliderProps {
  calories: string;
  protein: string;
  carbs: string;
  fats: string;
  fiber: string;
  sugar: string;
  sodium: string;
  onEditCalories: () => void;
  onEditProtein: () => void;
  onEditCarbs: () => void;
  onEditFats: () => void;
  onEditFiber: () => void;
  onEditSugar: () => void;
  onEditSodium: () => void;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export default function NutritionSlider({
  calories,
  protein,
  carbs,
  fats,
  fiber,
  sugar,
  sodium,
  onEditCalories,
  onEditProtein,
  onEditCarbs,
  onEditFats,
  onEditFiber,
  onEditSugar,
  onEditSodium,
  currentPage,
  onPageChange,
}: NutritionSliderProps) {
  return (
    <>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const page = Math.round(
            e.nativeEvent.contentOffset.x / e.nativeEvent.layoutMeasurement.width
          );
          onPageChange(page);
        }}
        style={styles.nutritionSlider}
      >
        {/* Page 1: Main Macros */}
        <View style={[styles.sliderPage, { width }]}>
          <CaloriesCard calories={calories} onPress={onEditCalories} />
          <MacrosGrid
            protein={protein}
            carbs={carbs}
            fats={fats}
            onEditProtein={onEditProtein}
            onEditCarbs={onEditCarbs}
            onEditFats={onEditFats}
          />
        </View>

        {/* Page 2: Micronutrients & Health Score */}
        <View style={[styles.sliderPage, { width }]}>
          <MicronutrientsGrid
            fiber={fiber}
            sugar={sugar}
            sodium={sodium}
            onEditFiber={onEditFiber}
            onEditSugar={onEditSugar}
            onEditSodium={onEditSodium}
          />
          <HealthScoreCard score={70} maxScore={100} />
        </View>
      </ScrollView>

      {/* Pagination Dots */}
      <View style={styles.paginationDots}>
        <View style={[styles.dot, currentPage === 0 && styles.dotActive]} />
        <View style={[styles.dot, currentPage === 1 && styles.dotActive]} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  nutritionSlider: {
    flexGrow: 0,
  },
  sliderPage: {
    paddingTop: 8,
  },
  paginationDots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingTop: 10,
    paddingBottom: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#E0E0E0",
  },
  dotActive: {
    backgroundColor: colors.primaryBackground,
    width: 24,
  },
});

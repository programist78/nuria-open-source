import { View, StyleSheet, Pressable, Image } from "react-native";
import { router } from "expo-router";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import Icon from "@/components/Icon";
import { t } from "@/const/translations";
import { Utensils } from "lucide-react-native";
import { shadowBoxStyle } from "@/utils/shadowStyle";

interface Meal {
  id: number | string;
  name: string;
  time: string;
  image?: string | null;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  type?: "scanned" | "barcoded";
}

interface MealCardProps {
  meal: Meal;
  onPress?: () => void;
}

export default function MealCard({ meal, onPress }: MealCardProps) {
  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      const pathname =
        meal.type === "barcoded"
          ? "/(tabs)/home/barcoded-details"
          : "/(tabs)/home/scan-result";

      router.push({
        pathname: pathname as any,
        params: {
          foodId: meal.id.toString(),
          foodType: meal.type || "scanned",
        },
      });
    }
  };

  return (
    <Pressable
      style={[
        styles.mealCard,
        shadowBoxStyle(0, 2, 12, 0.06),
      ]}
      onPress={handlePress}
    >
      <View style={styles.mealImageContainer}>
        {meal.image ? (
          <Image
            source={{ uri: meal.image }}
            resizeMode="cover"
            style={styles.mealImage}
          />
        ) : (
          <Utensils size={40} />
        )}
      </View>
      <View style={styles.mealInfo}>
        <View style={styles.mealHeader}>
          <Text style={styles.mealName} numberOfLines={1} ellipsizeMode="tail">
            {meal.name}
          </Text>
          <Text style={styles.mealTime}>{meal.time}</Text>
        </View>
        <View style={styles.mealCalories}>
          <Icon name="calories" size={16} color={Colors.primary} />
          <Text style={styles.caloriesText}>
            {meal.calories} {t("caloriesSmall")}
          </Text>
        </View>
        <View style={styles.mealMacros}>
          <View style={styles.macroTag}>
            <Icon name="protein" size={12} color={Colors.protein} />
            <Text style={styles.macroTagText}>{meal.protein}g</Text>
          </View>
          <View style={styles.macroTag}>
            <Icon name="carbs" size={12} color={Colors.carbs} />
            <Text style={styles.macroTagText}>{meal.carbs}g</Text>
          </View>
          <View style={styles.macroTag}>
            <Icon name="fats" size={12} color={Colors.fats} />
            <Text style={styles.macroTagText}>{meal.fats}g</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  mealCard: {
    flexDirection: "row",
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  mealImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 16,
    backgroundColor: Colors.lightGray + "40",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  mealImageEmoji: {
    fontSize: 48,
  },
  mealImage: {
    width: "100%",
    height: "100%",
    borderRadius: 16,
  },
  mealInfo: {
    flex: 1,
    justifyContent: "space-between",
  },
  mealHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  mealName: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.text,
    flex: 1,
  },
  mealTime: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginLeft: 8,
  },
  mealCalories: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  caloriesText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
  },
  mealMacros: {
    flexDirection: "row",
    gap: 8,
  },
  macroTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  macroTagIcon: {
    fontSize: 14,
  },
  macroTagText: {
    fontSize: 13,
    fontWeight: "500",
    color: Colors.textSecondary,
  },
});

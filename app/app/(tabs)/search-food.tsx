import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Pressable,
  TextInput,
} from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import { ArrowLeft, Search } from "lucide-react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";
import { shadowBoxStyle } from "@/utils/shadowStyle";

export default function SearchFoodScreen() {
  const [searchQuery, setSearchQuery] = useState("");

  // Mock search results
  const searchResults = [
    {
      name: "Egg Noodles",
      portion: "100g",
      calories: 183,
      protein: 7,
      carbs: 32,
      fats: 2.5,
    },
    {
      name: "Egg Noodles (cooked)",
      portion: "120g",
      calories: 220,
      protein: 8,
      carbs: 38,
      fats: 3,
    },
    {
      name: "Whole Wheat Noodles",
      portion: "100g",
      calories: 160,
      protein: 6,
      carbs: 30,
      fats: 1.5,
    },
  ];

  const handleSelectFood = (food: any) => {
    // TODO: Navigate to scan result with selected food data
    router.push("/(tabs)/home/scan-result" as any);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.title}>{t("searchFood")}</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.searchContainer}>
        <View style={[styles.searchInputContainer, shadowBoxStyle()]}>
          <Search size={20} color={Colors.darkGray} />
          <TextInput
            style={styles.searchInput}
            placeholder={t("searchForFood")}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {searchQuery.length > 0 ? (
          <>
            <Text style={styles.resultsTitle}>
              {searchResults.length} {t("resultsFound")}
            </Text>
            {searchResults.map((food, index) => (
              <Pressable
                key={index}
                style={({ pressed }) => [
                  styles.foodItem,
                  pressed && styles.foodItemPressed,
                  shadowBoxStyle(),
                ]}
                onPress={() => handleSelectFood(food)}
              >
                <View style={styles.foodIcon}>
                  <Text style={styles.foodIconText}>🍝</Text>
                </View>
                <View style={styles.foodInfo}>
                  <Text style={styles.foodName}>{food.name}</Text>
                  <Text style={styles.foodPortion}>{food.portion}</Text>
                  <Text style={styles.foodMacros}>
                    P: {food.protein}g • C: {food.carbs}g • F: {food.fats}g
                  </Text>
                </View>
                <View style={styles.foodCalories}>
                  <Text style={styles.foodCaloriesValue}>{food.calories}</Text>
                  <Text style={styles.foodCaloriesLabel}>{t("kcal")}</Text>
                </View>
              </Pressable>
            ))}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>🔍</Text>
            <Text style={styles.emptyStateText}>{t("searchForFoodStart")}</Text>
            <Text style={styles.emptyStateSubtext}>
              {t("startTypingToFind")}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  searchContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  resultsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.darkGray,
    marginBottom: 16,
  },
  foodItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  foodItemPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  foodIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: Colors.lightGray,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  foodIconText: {
    fontSize: 28,
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 4,
  },
  foodPortion: {
    fontSize: 13,
    color: Colors.darkGray,
    marginBottom: 4,
  },
  foodMacros: {
    fontSize: 12,
    color: Colors.darkGray,
  },
  foodCalories: {
    alignItems: "flex-end",
  },
  foodCaloriesValue: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
  },
  foodCaloriesLabel: {
    fontSize: 12,
    color: Colors.darkGray,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 80,
    paddingHorizontal: 24,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16,
    opacity: 0.3,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: Colors.darkGray,
    textAlign: "center",
  },
});

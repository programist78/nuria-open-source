import { View, StyleSheet, Pressable } from "react-native";
import { Plus, Trash2 } from "lucide-react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";
import { shadowBoxStyle } from "@/utils/shadowStyle";

export interface Ingredient {
  id: number;
  name: string;
  calories: string;
  portion: string;
}

interface IngredientsSectionProps {
  ingredients: Ingredient[];
  onAddIngredient: () => void;
  onDeleteIngredient: (id: number) => void;
  onEditIngredient?: (ingredient: Ingredient) => void;
}

export default function IngredientsSection({
  ingredients,
  onAddIngredient,
  onDeleteIngredient,
  onEditIngredient,
}: IngredientsSectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t("ingredients")}</Text>
        <Pressable style={styles.addMoreButton} onPress={onAddIngredient}>
          <Plus size={18} color={Colors.textSecondary} />
          <Text style={styles.addMoreText}>{t("addMore")}</Text>
        </Pressable>
      </View>
      <View
        style={[
          styles.ingredientsList,
          shadowBoxStyle(0, 8, 22, 0.09, "20, 180, 127"),
        ]}
      >
        {ingredients.map((ingredient, index) => (
          <Pressable
            key={ingredient.id}
            style={[
              styles.ingredientItem,
              index === ingredients.length - 1 && styles.ingredientItemLast,
            ]}
            onPress={() => onEditIngredient?.(ingredient)}
          >
            <View style={styles.ingredientInfo}>
              <Text
                style={styles.ingredientName}
              >
                {ingredient.name}
              </Text>
              <Text style={styles.ingredientCalories}>
                • {ingredient.calories} {t("cal")}
              </Text>
            </View>
            <View style={styles.ingredientActions}>
              <Text
                style={styles.ingredientPortion}
              >
                {ingredient.portion}
              </Text>
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  onDeleteIngredient(ingredient.id);
                }}
                style={styles.deleteButton}
              >
                <Trash2 size={18} color={Colors.error} />
              </Pressable>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
  },
  addMoreButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: "rgba(20, 180, 127, 0.1)",
  },
  addMoreText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#5E7B70",
  },
  ingredientsList: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.04)",
  },
  ingredientItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  ingredientItemLast: {
    borderBottomWidth: 0,
  },
  ingredientInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 8,
    minWidth: 0,
    marginRight: 12,
    overflow: "hidden",
  },
  ingredientName: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    width: "60%",
    minWidth: 0,
  },
  ingredientCalories: {
    fontSize: 14,
    color: Colors.textSecondary,
    width: "35%",
    minWidth: 0,
  },
  ingredientActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flexShrink: 0,
  },
  ingredientPortion: {
    fontSize: 14,
    color: Colors.textSecondary,
    width: 100,
    minWidth: 0,
  },
  deleteButton: {
    padding: 4,
  },
});

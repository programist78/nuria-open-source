import { View, StyleSheet } from "react-native";
import MacroCard from "./MacroCard";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";

interface MacrosGridProps {
  protein: string;
  carbs: string;
  fats: string;
  onEditProtein: () => void;
  onEditCarbs: () => void;
  onEditFats: () => void;
}

export default function MacrosGrid({
  protein,
  carbs,
  fats,
  onEditProtein,
  onEditCarbs,
  onEditFats,
}: MacrosGridProps) {
  return (
    <View style={styles.macrosRow}>
      <MacroCard
        iconName="protein"
        label={t("protein")}
        value={protein}
        unit={t("g")}
        iconColor={Colors.protein}
        onPress={onEditProtein}
      />
      <MacroCard
        iconName="carbs"
        label={t("carbs")}
        value={carbs}
        unit={t("g")}
        iconColor={Colors.carbs}
        onPress={onEditCarbs}
      />
      <MacroCard
        iconName="fats"
        label={t("fats")}
        value={fats}
        unit={t("g")}
        iconColor={Colors.fats}
        onPress={onEditFats}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  macrosRow: {
    flexDirection: "row",
    paddingHorizontal: 24,
    marginBottom: 12,
    gap: 12,
  },
});

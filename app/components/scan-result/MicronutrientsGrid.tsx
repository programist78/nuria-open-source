import { View, StyleSheet } from "react-native";
import MacroCard from "./MacroCard";
import colors from "@/constants/colors";
import { t } from "@/const/translations";

interface MicronutrientsGridProps {
  fiber: string;
  sugar: string;
  sodium: string;
  onEditFiber: () => void;
  onEditSugar: () => void;
  onEditSodium: () => void;
}

export default function MicronutrientsGrid({
  fiber,
  sugar,
  sodium,
  onEditFiber,
  onEditSugar,
  onEditSodium,
}: MicronutrientsGridProps) {
  return (
    <View style={styles.macrosRow}>
      <MacroCard
        iconName="fiber"
        label={t("fiber")}
        value={fiber}
        unit={t("g")}
        onPress={onEditFiber}
      />
      <MacroCard
        iconName="sugar"
        label={t("sugar")}
        value={sugar}
        unit={t("g")}
        iconColor={colors.sugar}
        onPress={onEditSugar}
      />
      <MacroCard
        iconName="sodium"
        label={t("sodium")}
        value={sodium}
        unit={t("mg")}
        onPress={onEditSodium}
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

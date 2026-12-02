import { View, StyleSheet, Pressable } from "react-native";
import Text from "@/components/Text";
import Icon from "@/components/Icon";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";
import { LinearGradient } from "expo-linear-gradient";
import { shadowBoxStyle } from "@/utils/shadowStyle";

interface CaloriesCardProps {
  calories: string;
  onPress: () => void;
}

export default function CaloriesCard({ calories, onPress }: CaloriesCardProps) {
  return (
    <Pressable onPress={onPress} style={styles.caloriesCardShadow}>
      <LinearGradient
        colors={["#FEFFFE", "#ECF8F2", "#7EDDB0"]}
        locations={[0, 0.62, 1]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.caloriesCard}
      >
        {/* <View style={styles.cardGlow} /> */}

        <View style={styles.caloriesContent}>
          <Text style={styles.caloriesValue}>{calories}</Text>
          <Text style={styles.caloriesLabel}>{t("calories")}</Text>
        </View>

        <View style={styles.caloriesIconContainer}>
          <Icon name="calories" size={28} color={Colors.primaryBackground} />
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  caloriesCardShadow: {
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 28,
    ...shadowBoxStyle(0, 10, 26, 0.12, "20, 180, 127"),
    shadowColor: "rgb(20, 180, 127)",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.125,
    shadowRadius: 8,
  },
  caloriesCard: {
    overflow: "hidden",
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 28,
    paddingVertical: 22,
    paddingHorizontal: 24,
  },
  cardGlow: {
    position: "absolute",
    top: -42,
    right: -18,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(20, 180, 127, 0.14)",
  },
  caloriesIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    // backgroundColor: "rgba(255, 255, 255, 0.42)",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    alignItems: "center",
    justifyContent: "center",
  },
  caloriesContent: {
    flex: 1,
    marginRight: 20,
  },
  caloriesLabel: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  caloriesValue: {
    fontSize: 42,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 6,
  },
});

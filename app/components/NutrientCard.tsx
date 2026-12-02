import { View, StyleSheet } from "react-native";
import Text from "./Text";
import Colors from "@/constants/colors";
import { LucideIcon } from "lucide-react-native";

interface NutrientCardProps {
  icon: LucideIcon;
  iconColor: string;
  name: string;
  value: number;
  maxValue: number;
  unit: string;
}

export default function NutrientCard({
  icon: Icon,
  iconColor,
  name,
  value,
  maxValue,
  unit,
}: NutrientCardProps) {
  const percentage = Math.round((value / maxValue) * 100);
  const progressWidth = Math.min(percentage, 100);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: iconColor + "20" }]}>
          <Icon size={20} color={iconColor} />
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.infoIcon}>ⓘ</Text>
        </View>
        <Text style={styles.percentage}>{percentage}%</Text>
      </View>
      <View style={styles.valueContainer}>
        <Text style={styles.value}>
          {value} <Text style={styles.unit}>/ {maxValue} {unit}</Text>
        </Text>
      </View>
      <View style={styles.progressBarContainer}>
        <View
          style={[
            styles.progressBar,
            { width: `${progressWidth}%`, backgroundColor: iconColor },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  info: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
  },
  infoIcon: {
    fontSize: 14,
    color: Colors.darkGray,
  },
  percentage: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  valueContainer: {
    marginBottom: 12,
  },
  value: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },
  unit: {
    fontSize: 13,
    color: Colors.darkGray,
    fontWeight: "400",
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: Colors.lightGray,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: 4,
  },
});


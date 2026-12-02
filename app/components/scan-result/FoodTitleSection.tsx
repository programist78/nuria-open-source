import { View, StyleSheet, Pressable } from "react-native";
import { Edit2 } from "lucide-react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";

interface FoodTitleSectionProps {
  foodName: string;
  onEditFoodName: () => void;
  servings: string;
  onEditServings: () => void;
  timestamp?: string;
}

export default function FoodTitleSection({
  foodName,
  onEditFoodName,
  servings,
  onEditServings,
  timestamp,
}: FoodTitleSectionProps) {
  return (
    <View style={styles.titleSection}>
      <View style={styles.titleRow}>
        <Pressable style={styles.foodNameContainer} onPress={onEditFoodName}>
          <Text style={styles.foodName}>{foodName}</Text>
          {/* <Edit2 size={20} color={Colors.text} strokeWidth={2.5} style={styles.editIcon} /> */}
        </Pressable>
        {/* <Pressable style={styles.servingsButton} onPress={onEditServings}>
          <Text style={styles.servingsText}>{servings}</Text>
          <Edit2 size={16} color={Colors.text} strokeWidth={2.5} />
        </Pressable> */}
      </View>
      {timestamp && <Text style={styles.timestamp}>{timestamp}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  titleSection: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  foodNameContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  foodName: {
    flex: 1,
    fontSize: 28,
    fontWeight: "700",
    color: Colors.text,
    lineHeight: 36,
  },
  editIcon: {
    marginTop: 8,
  },
  servingsButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.text,
    marginLeft: 12,
  },
  servingsText: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.text,
  },
  timestamp: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
});


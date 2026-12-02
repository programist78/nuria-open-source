import { View, StyleSheet, TouchableOpacity } from "react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";

type Props = {
  setModalVisible: (modalVisible: boolean) => void;
};

export default function EmptyMealsState({ setModalVisible }: Props) {
  return (
    <TouchableOpacity style={styles.emptyStateCard} onPress={() => setModalVisible(true)}>
      <View style={styles.emptyMealPlaceholder}>
        <Text style={styles.emptyMealEmoji}>🥗</Text>
      </View>
      <Text style={styles.emptyStateMessage}>{t("tapToAddFirstMeal")}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  emptyStateCard: {
    backgroundColor: "#F3F4F6",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  emptyMealPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 16,
    backgroundColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyMealEmoji: {
    fontSize: 48,
  },
  emptyStateMessage: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
  },
});

import { useState, useEffect } from "react";
import { Modal, Pressable, StyleSheet, View, TextInput } from "react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import {
  toggleUpdateCaloriesModal,
  useSettingsStore,
} from "@/store/useSettingsStore";
import { changeDailyRecommendationsMutation } from "@/api/changeDailyRecommendations";
import { t } from "@/const/translations";

function formatDifference(value: number): string {
  if (value === 0) return "0";
  return value > 0 ? `+${value}` : `${value}`;
}

export default function UpdateCaloriesModal() {
  const showUpdateCaloriesModal = useSettingsStore(
    (state) => state.showUpdateCaloriesModal
  );
  const previousCalories = useSettingsStore(
    (state) => state.caloriesSettings?.previousCalories
  );
  const newCalories = useSettingsStore(
    (state) => state.caloriesSettings?.newCalories
  );

  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    if (showUpdateCaloriesModal) {
      setInputValue(formatDifference(newCalories - previousCalories));
    }
  }, [showUpdateCaloriesModal, newCalories, previousCalories]);

  const handleYes = async () => {
    try {
      const trimmed = inputValue.replace(/^\+/, "").trim();

      let value: number | null;

      if (trimmed === "" || trimmed === "-") {
        value = null;
      } else if (/^-?\d+$/.test(trimmed)) {
        value = Number(trimmed);
      } else {
        value = null;
      }

      if (value !== null) {
        const previous = previousCalories ?? 0;
        const newTotalCalories = previous + value;

        await changeDailyRecommendationsMutation({
          input: {
            calories: newTotalCalories,
          },
        });
      }
    } catch (error) {
      console.error("Unable to update calorie recommendations", error);
    } finally {
      toggleUpdateCaloriesModal(false);
    }
  };
  const handleNo = () => {
    toggleUpdateCaloriesModal(false);
  };

  return (
    <Modal
      visible={showUpdateCaloriesModal}
      transparent
      animationType="fade"
      onRequestClose={() => toggleUpdateCaloriesModal(false)}
    >
      <Pressable
        style={styles.overlay}
        onPress={() => toggleUpdateCaloriesModal(false)}
      >
        <Pressable style={styles.content} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.title}>{t("whatToUpdateCalories")}</Text>

          <View style={styles.valueRow}>
            <TextInput
              style={styles.input}
              value={inputValue}
              onChangeText={setInputValue}
              keyboardType="default"
              placeholder="0"
              placeholderTextColor={Colors.darkGray}
            />
            <Text style={styles.unit}>{t("calories")}</Text>
          </View>

          <View style={styles.buttons}>
            <Pressable
              style={[styles.button, styles.buttonNo]}
              onPress={handleNo}
            >
              <Text style={styles.buttonNoText}>{t("no")}</Text>
            </Pressable>
            <Pressable
              style={[styles.button, styles.buttonYes]}
              onPress={handleYes}
            >
              <Text style={styles.buttonYesText}>{t("yes")}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  content: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 24,
    width: "100%",
    maxWidth: 340,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    textAlign: "center",
    marginBottom: 20,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.lightGray + "60",
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.lightGray,
  },
  input: {
    flex: 1,
    fontSize: 22,
    fontWeight: "600",
    color: Colors.text,
    paddingVertical: 16,
  },
  unit: {
    fontSize: 16,
    color: Colors.darkGray,
    marginLeft: 8,
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonNo: {
    backgroundColor: Colors.lightGray,
  },
  buttonNoText: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.text,
  },
  buttonYes: {
    backgroundColor: Colors.text,
  },
  buttonYesText: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.white,
  },
});

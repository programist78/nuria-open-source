import { View, StyleSheet, Modal, Pressable } from "react-native";
import { X } from "lucide-react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { useState, useEffect } from "react";
import { t } from "@/const/translations";

interface MealPlanDaysModalProps {
  visible: boolean;
  onClose: (selectedDays: number | null) => void;
  onSelectDays: (days: number) => void;
}

const DAY_OPTIONS = [1, 3, 5, 7];

export default function MealPlanDaysModal({
  visible,
  onClose,
  onSelectDays,
}: MealPlanDaysModalProps) {
  const [selectedDays, setSelectedDays] = useState<number | null>(1);

  useEffect(() => {
    if (visible) {
      setSelectedDays(null);
    }
  }, [visible]);

  const handleSelectDays = (days: number) => {
    setSelectedDays(days);
  };

  const handleSubmit = () => {
    if (selectedDays !== null) {
      onSelectDays(selectedDays);
      onClose(selectedDays);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => onClose(selectedDays)}
    >
      <Pressable style={styles.modalOverlay} onPress={() =>onClose(selectedDays)}>
        <Pressable
          style={styles.modalContent}
          onPress={(e) => e.stopPropagation()}
        >
          <Pressable onPress={() => onClose(selectedDays)} style={styles.modalCloseButton}>
            <X size={24} color={Colors.text} />
          </Pressable>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {t("mealPlanDaysQuestion")}
            </Text>
          </View>

          <View style={styles.modalBody}>
            {DAY_OPTIONS.map((days) => (
              <Pressable
                key={days}
                style={[
                  styles.optionCard,
                  selectedDays === days && styles.optionCardPressed,
                ]}
                onPress={() => handleSelectDays(days)}
              >
                <Text
                  style={[
                    styles.optionText,
                    selectedDays === days && styles.optionTextPressed,
                  ]}
                >
                  {days} {days === 1 ? t("day") : t("days")}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            style={[
              styles.submitButton,
              selectedDays === null && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={selectedDays === null}
          >
            <Text
              style={[
                styles.submitButtonText,
                selectedDays === null && styles.submitButtonTextDisabled,
              ]}
            >
              {t("submit")}
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 24,
    margin: 24,
    width: "90%",
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
    flex: 1,
    marginRight: 16,
    textAlign: "center",
  },
  modalCloseButton: {
    padding: 4,
    justifyContent: "flex-end",
    alignItems: "flex-end",
  },
  modalBody: {
    gap: 12,
  },
  optionCard: {
    backgroundColor: Colors.lightGray,
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: Colors.lightGray,
    alignItems: "center",
  },
  optionCardPressed: {
    borderColor: Colors.text,
    backgroundColor: Colors.text,
  },
  optionText: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.text,
  },
  optionTextPressed: {
    color: Colors.white,
  },
  submitButton: {
    backgroundColor: Colors.text,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    marginTop: 24,
  },
  submitButtonDisabled: {
    backgroundColor: Colors.lightGray,
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.white,
  },
  submitButtonTextDisabled: {
    color: Colors.darkGray,
  },
});

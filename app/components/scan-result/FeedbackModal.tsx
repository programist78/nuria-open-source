import Colors from "@/constants/colors";
import { Modal, Pressable, StyleSheet, TextInput, View } from "react-native";
import Text from "../Text";
import { t } from "@/const/translations";
import { FEEDBACK_OPTIONS } from "./FoodReview";
import { useState } from "react";
import { addScannedFoodReviewMutation } from "@/api/addScannedFoodReview";
import { addBarcodedFoodReviewMutation } from "@/api/addBarcodedFoodReview";
import Toast from "react-native-toast-message";

interface FeedbackModalProps {
  visible: boolean;
  rating: number;
  type: "scanned" | "barcoded";
  id?: string;
  onClose: () => void;
}

export default function FeedbackModal({
  visible,
  rating,
  type,
  id,
  onClose,
}: FeedbackModalProps) {
  const [selectedFeedback, setSelectedFeedback] = useState<string[]>([]);
  const [otherText, setOtherText] = useState("");

  const toggleOption = (option: string) => {
    setSelectedFeedback((prev) =>
      prev.includes(option)
        ? prev.filter((o) => o !== option)
        : [...prev, option]
    );
  };

  const handleSendFeedback = async () => {
    const feedbackString = selectedFeedback
      .map((option) => {
        if (option === "Other (write)") {
          return otherText.trim();
        }
        return option;
      })
      .filter(Boolean)
      .join("\n");

    if (!id) return;

    try {
      if (type === "scanned") {
        const result = await addScannedFoodReviewMutation({
          input: {
            scannedFoodId: id,
            review: {
              feedback: feedbackString,
              stars: rating,
            },
          },
        });

        console.log("result from addScannedFoodReviewMutation", result);
      } else if (type === "barcoded") {
        const result = await addBarcodedFoodReviewMutation({
          input: {
            barcodedFoodId: id,
            review: {
              feedback: feedbackString,
              stars: rating,
            },
          },
        });

        console.log("result from addBarcodedFoodReviewMutation", result);
      }

      if (feedbackString.length !== 0) {
        Toast.show({
          type: "success",
          text1: "Thank you! It will help improve results",
          position: "top",
          visibilityTime: 2000,
        });
      }
    } catch (error) {
      console.error("error", error);
    }

    console.log({
      rating,
      feedback: feedbackString,
    });

    setSelectedFeedback([]);
    setOtherText("");

    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable style={styles.modalContent}>
          <Text style={styles.modalTitle}>{t("whatsWrong")}</Text>

          {FEEDBACK_OPTIONS.map((option) => (
            <Pressable
              key={option}
              style={styles.feedbackOption}
              onPress={() => toggleOption(option)}
            >
              <View
                style={[
                  styles.checkbox,
                  selectedFeedback.includes(option) && styles.checkboxSelected,
                ]}
              />
              <Text style={styles.feedbackText}>{option}</Text>
            </Pressable>
          ))}

          {selectedFeedback.includes("Other (write)") && (
            <TextInput
              style={styles.otherInput}
              placeholder="Write your feedback..."
              value={otherText}
              onChangeText={setOtherText}
              multiline
              textAlignVertical="top"
            />
          )}

          <Pressable style={styles.sendButton} onPress={handleSendFeedback}>
            <Text style={styles.sendButtonText}>Send</Text>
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
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
    textAlign: "center",
  },
  feedbackOption: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.gray,
    marginRight: 12,
  },

  checkboxSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  otherInput: {
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 12,
    padding: 12,
    minHeight: 80,
    marginBottom: 12,
  },
  sendButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  sendButtonText: {
    color: Colors.white,
    fontWeight: "600",
  },

  feedbackText: {
    fontSize: 14,
    color: Colors.text,
  },
});

import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Modal,
  TextInput,
  Image,
  Platform,
  Keyboard,
} from "react-native";
import { Star } from "lucide-react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import * as StoreReview from "expo-store-review";
import {
  toggleShowRatingModal,
  useHomeDataStore,
} from "@/store/useHomeDataStore";
import { sendFeedbackMutation } from "@/api/sendFeedback";
import { t } from "@/const/translations";

export default function RatingModal() {
  const visible = useHomeDataStore((state) => state.showRatingModal);

  const [rating, setRating] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>("");
  const [showFeedbackInput, setShowFeedbackInput] = useState(false);

  const handleStarPress = (selectedRating: number) => {
    setRating(selectedRating);

    if (selectedRating < 5) {
      console.log("User rating:", selectedRating);
      setShowFeedbackInput(true);
    } else if (selectedRating === 5) {
      setShowFeedbackInput(false);

      requestAppStoreReview();

      toggleShowRatingModal(false);
    }
  };

  const requestAppStoreReview = async () => {
    try {
      const isAvailable = await StoreReview.isAvailableAsync();

      if (isAvailable) {
        StoreReview.requestReview();
      } else {
        console.log("Store review not available on this device");
      }
    } catch (error) {
      console.error("Error requesting review:", error);
    }
  };

  const handleNotNow = () => {
    Keyboard.dismiss();
    toggleShowRatingModal(false);
  };

  const handleModalContentPress = () => {
    Keyboard.dismiss();
  };

  const handleSubmitFeedback = async () => {
    try {
      console.log("User feedback:", {
        rating,
        feedback,
      });

      const response = await sendFeedbackMutation({
        input: {
          stars: rating,
          feedback,
        },
      });
      console.log("response from sendFeedback", response);

      if (!response.data?.sendFeedback) {
        console.error("Something went wrong!");
      }
    } catch (error) {
      console.error("Error while sending a feedback:", error);
    } finally {
      toggleShowRatingModal(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleNotNow}
    >
      <Pressable style={styles.modalOverlay} onPress={handleNotNow}>
        <Pressable
          style={styles.modalContent}
          onPress={(e) => {
            e.stopPropagation();
            handleModalContentPress();
          }}
        >
          <View style={styles.iconContainer}>
            <View style={styles.appIcon}>
              <Image
                source={require("@/assets/images/icon.png")}
                style={styles.appIconImage}
                resizeMode="contain"
              />
            </View>
          </View>

          <Text style={styles.title}>{t("enjoyingNuria")}?</Text>

          <Text style={styles.subtitle}>
            {`${t("tapToRate")} ${
              Platform.OS === "android" ? "Google Play" : "App Store"
            }.`}
          </Text>

          <View style={styles.starsContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Pressable
                key={star}
                onPress={() => handleStarPress(star)}
                style={styles.starButton}
              >
                <Star
                  size={40}
                  color={star <= rating ? Colors.primary : Colors.gray}
                  fill={star <= rating ? Colors.primary : "transparent"}
                  strokeWidth={star <= rating ? 0 : 2}
                />
              </Pressable>
            ))}
          </View>

          {showFeedbackInput && (
            <View style={styles.feedbackContainer}>
              <Text style={styles.feedbackLabel}>{t("feedback")}</Text>
              <TextInput
                style={styles.feedbackInput}
                placeholder={`${t("feedbackPlaceholder")}...`}
                placeholderTextColor={Colors.darkGray}
                value={feedback}
                onChangeText={setFeedback}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              <Pressable
                style={({ pressed }) => [
                  styles.submitButton,
                  pressed && styles.submitButtonPressed,
                ]}
                onPress={handleSubmitFeedback}
              >
                <Text style={styles.submitButtonText}>{t("submit")}</Text>
              </Pressable>
            </View>
          )}

          {!showFeedbackInput && (
            <Pressable
              style={({ pressed }) => [
                styles.notNowButton,
                pressed && styles.notNowButtonPressed,
              ]}
              onPress={handleNotNow}
            >
              <Text style={styles.notNowButtonText}>{t("notNow")}</Text>
            </Pressable>
          )}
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
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  iconContainer: {
    marginBottom: 16,
  },
  appIcon: {
    width: 80,
    height: 80,
    borderRadius: 18,
    backgroundColor: Colors.lightGray,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  appIconImage: {
    width: "100%",
    height: "100%",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: Colors.text,
    marginBottom: 24,
    textAlign: "center",
  },
  starsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  starButton: {
    padding: 4,
  },
  feedbackContainer: {
    width: "100%",
    marginTop: 8,
    marginBottom: 16,
  },
  feedbackLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 12,
    textAlign: "center",
  },
  feedbackInput: {
    width: "100%",
    minHeight: 100,
    backgroundColor: Colors.lightGray + "40",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.text,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.gray,
  },
  submitButton: {
    backgroundColor: Colors.text,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  submitButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.white,
  },
  notNowButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  notNowButtonPressed: {
    opacity: 0.6,
  },
  notNowButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.primary,
  },
});

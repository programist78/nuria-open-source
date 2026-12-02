import { useState } from "react";
import { Keyboard, Modal, Pressable, TextInput, View } from "react-native";
import Text from "../Text";
import { t } from "@/const/translations";
import Colors from "@/constants/colors";
import { StyleSheet } from "react-native";
import {
  toggleShowFoodComment,
  useHomeDataStore,
} from "@/store/useHomeDataStore";

type Props = {
  handleSave: (userComment?: string) => Promise<void>;
};

export default function FoodComment({ handleSave }: Props) {
  const visible = useHomeDataStore((state) => state.showFoodComment);

  const [comment, setComment] = useState<string>("");

  // const handleSkip = () => {
  //   Keyboard.dismiss();
  //   toggleShowFoodComment(false);
  // };

  const handleSubmitComment = async () => {
    Keyboard.dismiss();
    await handleSave(comment.length === 0 ? undefined : comment);
    setComment('')
    toggleShowFoodComment(false);
  };

  const handleModalContentPress = () => {
    Keyboard.dismiss();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleSubmitComment}
    >
      <Pressable style={styles.modalOverlay} onPress={handleSubmitComment}>
        <Pressable
          style={styles.modalContent}
          onPress={(e) => {
            e.stopPropagation();
            handleModalContentPress();
          }}
        >
          <Text style={styles.title}>{t("commentTitle")}?</Text>

          <Text style={styles.subtitle}>{t("commentSubtitle")}</Text>

          <View style={styles.commentContainer}>
            <TextInput
              style={styles.commentInput}
              placeholder={t("commentPlaceholder")}
              placeholderTextColor={Colors.darkGray}
              value={comment}
              onChangeText={setComment}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <Pressable
              style={({ pressed }) => [
                styles.submitButton,
                pressed && styles.submitButtonPressed,
              ]}
              onPress={handleSubmitComment}
            >
              <Text style={styles.submitButtonText}>{t("save")}</Text>
            </Pressable>
          </View>
          <Pressable
            style={({ pressed }) => [
              styles.cancelButton,
              pressed && styles.cancelButtonPressed,
            ]}
            onPress={() => handleSubmitComment()}
          >
            <Text style={styles.cancelButtonText}>{t("skip")}</Text>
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
  commentContainer: {
    width: "100%",
    marginTop: 8,
    marginBottom: 16,
  },
  commentLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 12,
    textAlign: "center",
  },
  commentInput: {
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
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  cancelButtonPressed: {
    opacity: 0.6,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.primary,
  },
});

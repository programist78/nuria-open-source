import Colors from "@/constants/colors";
import { t } from "@/const/translations";
import { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Text from "../Text";
import { sendFeedbackImprovementsMutation } from "@/api/sendFeedbackImprovements";

interface RequestFeatureModalProps {
  visible: boolean;
  onClose: () => void;
}

export function RequestFeatureModal({
  visible,
  onClose,
}: RequestFeatureModalProps) {
  const [text, setText] = useState("");

  const handleSubmit = async () => {
    try {
      await sendFeedbackImprovementsMutation({
        input: {
          feedback: text,
        },
      });
    } catch (error) {
      console.error("error sendFeedbackImprovementsMutation", error);
    }

    setText("");
    onClose();
  };

  const handleClose = () => {
    setText("");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <Pressable style={styles.modalOverlay} onPress={handleClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardAvoid}
        >
          <Pressable style={styles.modalContent} onPress={() => {}}>
            <Text style={styles.modalTitle}>
              {t("requestFeatureModalTitle")}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={t("requestFeaturePlaceholder")}
              placeholderTextColor={Colors.darkGray}
              value={text}
              onChangeText={setText}
              multiline
              textAlignVertical="top"
            />
            <Pressable
              style={[
                styles.submitButton,
                !text.trim() && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={!text.trim()}
            >
              <Text style={styles.submitButtonText}>{t("send")}</Text>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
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
  keyboardAvoid: {
    width: "100%",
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
    marginBottom: 16,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 12,
    padding: 16,
    minHeight: 120,
    marginBottom: 20,
    fontSize: 16,
    color: Colors.text,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  submitButtonDisabled: {
    backgroundColor: Colors.darkGray,
  },
  submitButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
});

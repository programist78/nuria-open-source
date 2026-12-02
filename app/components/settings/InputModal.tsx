import { Modal, Pressable, View, TextInput, StyleSheet } from "react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";

interface InputModalProps {
  visible: boolean;
  title: string;
  value: string;
  onChangeText: (text: string) => void;
  onClose: () => void;
  onSave: () => void;
  onReset: () => void;
  unit: string;
}

export default function InputModal({
  visible,
  title,
  value,
  onChangeText,
  onClose,
  onSave,
  onReset,
  unit,
}: InputModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable
          style={styles.inputModalContent}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={styles.inputModalTitle}>{title}</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={value}
              onChangeText={onChangeText}
              keyboardType="numeric"
              autoFocus
            />
            <Text style={styles.inputUnit}>{unit}</Text>
          </View>
          <View style={styles.inputModalButtons}>
            <Pressable
              style={[styles.inputModalButton, styles.resetButton]}
              onPress={onReset}
            >
              <Text style={styles.resetButtonText}>{t("reset")}</Text>
            </Pressable>
            <Pressable
              style={[styles.inputModalButton, styles.saveButton]}
              onPress={onSave}
            >
              <Text style={styles.saveButtonText}>{t("save")}</Text>
            </Pressable>
          </View>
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
  },
  inputModalContent: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 24,
    margin: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  inputModalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 24,
    textAlign: "center",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.lightGray + "40",
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  input: {
    flex: 1,
    fontSize: 24,
    fontWeight: "600",
    color: Colors.text,
    paddingVertical: 16,
  },
  inputUnit: {
    fontSize: 18,
    color: Colors.darkGray,
    marginLeft: 8,
  },
  inputModalButtons: {
    flexDirection: "row",
    gap: 12,
  },
  inputModalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  resetButton: {
    backgroundColor: Colors.lightGray,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
  },
  saveButton: {
    backgroundColor: Colors.text,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.white,
  },
});


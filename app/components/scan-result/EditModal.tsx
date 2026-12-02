import { View, StyleSheet, Modal, Pressable, TextInput } from "react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";
import { useEffect, useState } from "react";

interface EditModalProps {
  visible: boolean;
  title: string;
  value: string;
  onChangeText: (text: string) => void;
  onClose: () => void;
  onSave?: (value: string) => void;
  unit: string;
  keyBoardType?: "default" | "numeric";
  isBtnDisabled?: boolean;
  validate?: (value: string) => boolean;
}

export default function EditModal({
  visible,
  title,
  value,
  onChangeText,
  onClose,
  onSave,
  unit,
  keyBoardType = "numeric",
  isBtnDisabled = false,
  validate,
}: EditModalProps) {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    if (visible) {
      setLocalValue(value);
    }
  }, [visible, value]);

  const isDisabled = validate ? validate(localValue) : isBtnDisabled;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={styles.modalOverlay}
        onPress={() => {
          onClose();
        }}
      >
        <Pressable style={styles.inputModalContent} onPress={() => {}}>
          <Text style={styles.inputModalTitle}>{title}</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={localValue}
              onChangeText={setLocalValue}
              keyboardType={keyBoardType}
              autoFocus
            />
            <Text style={styles.inputUnit}>{unit}</Text>
          </View>
          <View style={styles.inputModalButtons}>
            <Pressable
              style={[styles.inputModalButton, styles.resetButton]}
              onPress={() => {
                onClose();
              }}
            >
              <Text style={styles.resetButtonText}>{t("cancel")}</Text>
            </Pressable>
            <Pressable
              style={[
                styles.inputModalButton,
                styles.saveButton,
                isDisabled && styles.modalAddButtonDisabled,
              ]}
              onPress={() => {
                if (isDisabled) return;

                onSave?.(localValue);

                onClose();
              }}
              disabled={isDisabled}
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
    alignItems: "center",
  },
  inputModalContent: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 24,
    margin: 24,
    width: "85%",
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
  modalAddButtonDisabled: {
    backgroundColor: Colors.darkGray,
  },
});

import {
  View,
  StyleSheet,
  Modal,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { X } from "lucide-react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";
import { useState } from "react";

interface AddIngredientModalProps {
  visible: boolean;
  name: string;
  calories: string;
  portion: string;
  onChangeName: (text: string) => void;
  onChangeCalories: (text: string) => void;
  onChangePortion: (text: string) => void;
  onAdd: () => void;
  onClose: () => void;
  isEditMode?: boolean;
}

export default function AddIngredientModal({
  visible,
  name,
  calories,
  portion,
  onChangeName,
  onChangeCalories,
  onChangePortion,
  onAdd,
  onClose,
  isEditMode = false,
}: AddIngredientModalProps) {
  const [extraHeight, setExtraHeight] = useState(100);
  const isDisabled = !name.trim() || !calories.trim() || !portion.trim();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable
          style={styles.modalContent}
          onPress={(e) => e.stopPropagation()}
        >
          <KeyboardAwareScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: "flex-end" }}
            enableOnAndroid={true}
            extraScrollHeight={extraHeight}
            keyboardOpeningTime={0}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {isEditMode ? t("editIngredient") : t("addIngredient")}
              </Text>
              <Pressable onPress={onClose} style={styles.modalCloseButton}>
                <X size={24} color={Colors.text} />
              </Pressable>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{t("name")}</Text>
                <TextInput
                  style={styles.modalInput}
                  value={name}
                  onChangeText={onChangeName}
                  placeholder={t("egTomato")}
                  placeholderTextColor={Colors.darkGray}
                  onFocus={() => setExtraHeight(30)}
                  onBlur={() => setExtraHeight(100)}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{t("numberOfCalories")}</Text>
                <TextInput
                  style={styles.modalInput}
                  value={calories}
                  onChangeText={onChangeCalories}
                  placeholder={t("egTwentyFive")}
                  keyboardType="numeric"
                  placeholderTextColor={Colors.darkGray}
                  onFocus={() => setExtraHeight(60)}
                  onBlur={() => setExtraHeight(100)}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{t("portion")}</Text>
                <TextInput
                  style={styles.modalInput}
                  value={portion}
                  onChangeText={onChangePortion}
                  placeholder={t("egOneMedium")}
                  placeholderTextColor={Colors.darkGray}
                />
              </View>

              <Pressable
                style={[
                  styles.modalAddButton,
                  isDisabled && styles.modalAddButtonDisabled,
                ]}
                onPress={onAdd}
                disabled={isDisabled}
              >
                <Text
                  style={[
                    styles.modalAddButtonText,
                    isDisabled && styles.modalAddButtonTextDisabled,
                  ]}
                >
                  {isEditMode ? t("save") : t("addIngredient")}
                </Text>
              </Pressable>
            </View>
          </KeyboardAwareScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
    minHeight: "60%",
    justifyContent: "flex-end",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
  },
  modalCloseButton: {
    padding: 4,
  },
  modalBody: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 8,
  },
  modalInput: {
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.lightGray,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    color: Colors.text,
  },
  modalAddButton: {
    backgroundColor: Colors.text,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    marginTop: 12,
  },
  modalAddButtonDisabled: {
    backgroundColor: Colors.lightGray,
  },
  modalAddButtonText: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.white,
  },
  modalAddButtonTextDisabled: {
    color: Colors.darkGray,
  },
});

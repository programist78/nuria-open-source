import { Modal, Pressable, View, ScrollView, StyleSheet } from "react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { LANGUAGES } from "@/constants/languages";
import { t } from "@/const/translations";

interface LanguagePickerModalProps {
  visible: boolean;
  selectedLanguage: string;
  onClose: () => void;
  onSelectLanguage: (langCode: string) => void;
}

export default function LanguagePickerModal({
  visible,
  selectedLanguage,
  onClose,
  onSelectLanguage,
}: LanguagePickerModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <View style={styles.modalContent}>
          <View style={styles.modalHandle} />
          <Text style={styles.modalTitle}>{t("selectLanguage")}</Text>
          <ScrollView style={styles.languageList}>
            {LANGUAGES.map((lang) => (
              <Pressable
                key={lang.code}
                onPress={() => onSelectLanguage(lang.code)}
                style={({ pressed }) => [
                  styles.languageOption,
                  pressed && styles.languageOptionPressed,
                  selectedLanguage === lang.code &&
                    styles.languageOptionSelected,
                ]}
              >
                <Text style={styles.languageOptionFlag}>{lang.flag}</Text>
                <Text style={styles.languageOptionText}>{lang.label}</Text>
                {selectedLanguage === lang.code && (
                  <View style={styles.checkmark}>
                    <Text style={styles.checkmarkText}>✓</Text>
                  </View>
                )}
              </Pressable>
            ))}
          </ScrollView>
        </View>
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
    paddingTop: 8,
    paddingBottom: 40,
    maxHeight: "70%",
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.lightGray,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
    textAlign: "center",
    marginBottom: 16,
  },
  languageList: {
    paddingHorizontal: 24,
  },
  languageOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  languageOptionPressed: {
    backgroundColor: Colors.lightGray,
  },
  languageOptionSelected: {
    backgroundColor: Colors.lightGray,
  },
  languageOptionFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  languageOptionText: {
    flex: 1,
    fontSize: 17,
    fontWeight: "500",
    color: Colors.text,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.text,
    alignItems: "center",
    justifyContent: "center",
  },
  checkmarkText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.white,
  },
});


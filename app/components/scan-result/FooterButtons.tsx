import { View, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Sparkles } from "lucide-react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";
interface FooterButtonsProps {
  onFixIssue: () => void;
  onDone: () => void;
}

export default function FooterButtons({
  onFixIssue,
  onDone,
}: FooterButtonsProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 32) }]}>
      <Pressable
        style={({ pressed }) => [
          styles.fixIssueButton,
          pressed && styles.buttonPressed,
        ]}
        onPress={onFixIssue}
      >
        <View style={styles.fixIssueContent}>
          <Sparkles size={20} color={Colors.text} />
          <Text style={styles.fixIssueButtonText}>{t("fixIssue")}</Text>
        </View>
      </Pressable>
      <Pressable
        style={({ pressed }) => [
          styles.doneButton,
          pressed && styles.buttonPressed,
        ]}
        onPress={onDone}
      >
        <Text style={styles.doneButtonText}>{t("save")}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    paddingHorizontal: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
    flexDirection: "row",
    gap: 12,
  },
  fixIssueButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.white,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderColor: Colors.text,
  },

  fixIssueContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    maxWidth: "80%",
  },
  fixIssueButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    textAlign: "center",
    flexShrink: 1,
  },
  doneButton: {
    flex: 1,
    backgroundColor: Colors.text,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
});

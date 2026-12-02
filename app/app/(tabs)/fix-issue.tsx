import {
  View,
  StyleSheet,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Sparkles } from "lucide-react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { emitWithRetry } from "@/config/socket";
import tokenService from "@/services/token";
import { useProcessingStore } from "@/store/useProcessingStore";
import { t } from "@/const/translations";
import { shadowBoxStyle } from "@/utils/shadowStyle";

export default function FixIssueScreen() {
  const params = useLocalSearchParams();
  const foodId = params.id as string;
  const foodType = params.type as "scanned" | "barcoded";

  const [issueDescription, setIssueDescription] = useState("");
  const { addProcessingItem } = useProcessingStore();

  const handleUpdate = async () => {
    if (issueDescription.trim() && foodId) {
      try {
        const token = await tokenService.get();
        if (!token) {
          console.error("No token available");
          return;
        }

        let success = false;
        if (foodType === "scanned") {
          success = await emitWithRetry("fixScannedFood", {
            token,
            scannedFoodId: foodId,
            comment: issueDescription.trim(),
          });
        } else if (foodType === "barcoded") {
          success = await emitWithRetry("fixBarcodedFood", {
            token,
            barcodedFoodId: foodId,
            comment: issueDescription.trim(),
          });
        }

        if (!success) {
          console.error("Failed to emit fix event");
          return;
        }

        const createdAt = new Date().toISOString();
        addProcessingItem({
          id: foodId,
          type: foodType,
          createdAt,
        });

        router.push("/(tabs)/home" as any);
      } catch (error) {
        console.error("Error sending fix request:", error);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backButton}>
              <ArrowLeft size={24} color={Colors.text} />
            </Pressable>
          </View>

          <View style={styles.content}>
            <View style={styles.titleContainer}>
              <Sparkles size={28} color={Colors.text} />
              <Text style={styles.title}>{t("fixResult")}</Text>
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                placeholder={t("describeWhatNeedsFixed")}
                placeholderTextColor={Colors.darkGray}
                value={issueDescription}
                onChangeText={setIssueDescription}
                multiline
                textAlignVertical="top"
                autoFocus
              />
            </View>

            <View style={styles.exampleContainer}>
              <Text style={styles.exampleLabel}>{t("exampleLabel")}</Text>
              <Text style={styles.exampleText}>{t("exampleText")}</Text>
            </View>
          </View>

          <View style={styles.footer}>
            <Pressable
              style={({ pressed }) => [
                styles.updateButton,
                !issueDescription.trim() && styles.updateButtonDisabled,
                pressed && styles.updateButtonPressed,
                issueDescription.trim() && shadowBoxStyle(0, 4, 8, 0.2),
              ]}
              onPress={handleUpdate}
              disabled={!issueDescription.trim()}
            >
              <Text
                style={[
                  styles.updateButtonText,
                  !issueDescription.trim() && styles.updateButtonTextDisabled,
                ]}
              >
                {t("update")}
              </Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.lightGray,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: Colors.text,
    flexShrink: 1,
    flexWrap: "wrap",
  },
  inputContainer: {
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.text,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    minHeight: 120,
  },
  textInput: {
    fontSize: 16,
    color: Colors.text,
    lineHeight: 24,
  },
  exampleContainer: {
    backgroundColor: Colors.lightGray,
    borderRadius: 16,
    padding: 20,
  },
  exampleLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
  },
  exampleText: {
    fontSize: 15,
    color: Colors.text,
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    paddingTop: 16,
  },
  updateButton: {
    backgroundColor: Colors.text,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  updateButtonDisabled: {
    backgroundColor: Colors.lightGray,
    shadowOpacity: 0,
    elevation: 0,
  },
  updateButtonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  updateButtonText: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.white,
  },
  updateButtonTextDisabled: {
    color: Colors.darkGray,
  },
});

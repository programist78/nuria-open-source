import {
  View,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Keyboard,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { useState, useRef, useEffect } from "react";
import { router } from "expo-router";
import { ArrowLeft, Mic } from "lucide-react-native";
import Text from "../Text";
import Colors from "@/constants/colors";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";
import { Animated } from "react-native";
import tokenService from "@/services/token";
import { emitWithRetry } from "@/config/socket";
import { getLanguageNameInEnglish } from "@/utils/languageMapper";
import { useLocale } from "@/contexts/LocaleContext";
import { useProcessingStore } from "@/store/useProcessingStore";
import { checkAndRequestReview } from "@/utils/reviewRequest";
import { speechLangMap } from "@/utils/speechLangMap";
import { t } from "@/const/translations";
import { getUserInfoQuery } from "@/api/getUserInfo";
import { LanguagePickerModal } from "../settings";
import { changeUserInfoMutation } from "@/api/changeUserInfo";
import { useHomeDataStore } from "@/store/useHomeDataStore";
import { getSelectedDate, getTodayIndex } from "@/utils/home";

type Props = {
  setIsLoading: (isLoading: boolean) => void;
  isLoading: boolean;
  onSave: () => void;
};

const { todayIndex } = getTodayIndex();

export default function DescribeScreen({
  setIsLoading,
  isLoading,
  onSave,
}: Props) {
  const [text, setText] = useState("");
  const textInputRef = useRef<TextInput>(null);
  const pulse = useRef(new Animated.Value(1)).current;

  const { locale, setLocale } = useLocale();
  const { addProcessingItem } = useProcessingStore();

  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [voiceModeLang, setVoiceModeLang] = useState<string | null>(null);

  const [recognizing, setRecognizing] = useState(false);
  const [transcript, setTranscript] = useState("");

  const selectedDayIndex = useHomeDataStore((state) => state.selectedDayIndex);

  useSpeechRecognitionEvent("start", () => setRecognizing(true));
  useSpeechRecognitionEvent("end", () => {
    setRecognizing(false);

    if (transcript.trim().length > 0) {
      setText((prev) => (prev + " " + transcript).trim());
      setTranscript("");
    }
  });
  useSpeechRecognitionEvent("result", (event) => {
    const t = event.results[0]?.transcript ?? "";

    setTranscript(t);
  });
  useSpeechRecognitionEvent("error", (event) => {
    console.log("error code:", event.error, "error message:", event.message);
  });

  const handleStart = async () => {
    if (recognizing) return;

    try {
      const result =
        await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!result.granted) {
        console.warn("No mic permission");
        return;
      }
      if (!voiceModeLang) {
        setShowLanguagePicker(true);
        return;
      }

      if (!speechLangMap[voiceModeLang]) {
        Alert.alert(t("voiceNotSupported"), t("voiceNotSupportedMessage"), [
          { text: "OK", onPress: () => setShowLanguagePicker(true) },
        ]);
        return;
      }

      setRecognizing(true);
      setTranscript("");

      await ExpoSpeechRecognitionModule.start({
        lang: speechLangMap[voiceModeLang],
        interimResults: true,
        continuous: false,
      });
    } catch (e) {
      console.log("Speech error:", e);
    }
  };

  const handleLanguageChange = async (langCode: string) => {
    await setLocale(langCode);

    const response = await changeUserInfoMutation({
      input: {
        voiceModeLang: langCode,
      },
    });
    console.log("response from changeUserInfoMutation", response);

    setVoiceModeLang(langCode);
    setShowLanguagePicker(false);

    if (!speechLangMap[langCode]) {
      Alert.alert(t("voiceNotSupported"), t("voiceNotSupportedMessage"), [
        { text: "OK" },
      ]);
      return;
    }

    try {
      setRecognizing(true);
      setTranscript("");

      await ExpoSpeechRecognitionModule.start({
        lang: speechLangMap[langCode],
        interimResults: true,
        continuous: false,
      });
    } catch (e) {
      console.log("Speech error after language selection:", e);
      setRecognizing(false);
    }
  };

  const handleStop = async () => {
    try {
      await ExpoSpeechRecognitionModule.stop();
    } catch (e) {
      console.log("Stop speech error:", e);
    } finally {
      setRecognizing(false);
    }
  };

  const handleSave = async () => {
    if (!text || text.trim() === "") {
      Alert.alert(t("textNotFound"), t("pleaseWriteOrSpeak"), [{ text: "OK" }]);
      return;
    }

    setIsLoading(true);

    try {
      const token = await tokenService.get();

      if (!token) {
        console.error("No token available");
        setIsLoading(false);
        return;
      }

      const createdAt = getSelectedDate(selectedDayIndex, todayIndex).toISOString();
      const language = getLanguageNameInEnglish(locale);

      const success = await emitWithRetry("createScannedFood", {
        token,
        createdAt,
        foodDescription: text,
        language,
      });

      if (success) {
        console.log("Emitted createScannedFood event", {
          createdAt,
          foodDescription: text,
          language,
        });

        const tempId = `temp_${Date.now()}`;
        addProcessingItem({
          id: tempId,
          type: "scanned",
          createdAt,
        });
      } else {
        console.error("Failed to emit createScannedFood event");
        setIsLoading(false);
        return;
      }

      router.push("/(tabs)/home");
      setIsLoading(false);
      setText("");
      onSave();

      setTimeout(() => {
        checkAndRequestReview();
      }, 1000);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        const userInfo = await getUserInfoQuery();

        console.log(
          "userInfo.data?.getUserInfo.voiceModeLang",
          userInfo.data?.getUserInfo.voiceModeLang
        );

        if (userInfo.data?.getUserInfo.voiceModeLang) {
          setVoiceModeLang(userInfo.data.getUserInfo.voiceModeLang);
        }
      } catch (error) {
        console.error("Failed to load user info:", error);
      }
    };

    loadUserInfo();
  }, []);

  useEffect(() => {
    if (recognizing) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1.15,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulse.stopAnimation();
      pulse.setValue(1);
    }
  }, [recognizing]);

  return (
    <>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 1}
      >
        <View style={styles.describe}>
          <Pressable style={{ flex: 1 }} onPress={Keyboard.dismiss}>
            <SafeAreaView style={[styles.overlay, { gap: 40 }]}>
              <View style={styles.header}>
                <Pressable
                  style={styles.headerButton}
                  onPress={() => {
                    router.back();
                  }}
                >
                  <ArrowLeft size={24} color={Colors.white} />
                </Pressable>
              </View>

              <View style={styles.titleContainer}>
                <Text
                  style={[
                    styles.headerTitle,
                    { color: Colors.text, textAlign: "center", fontSize: 18 },
                  ]}
                >
                  {t("describeMeal")}
                </Text>
              </View>

              {/* Text Input Frame */}
              <View style={styles.scanFrame}>
                <View style={styles.inputContainer}>
                  {!text && !transcript && (
                    <Text style={styles.fakePlaceholder}>
                      {t("placeholder")}
                    </Text>
                  )}

                  <TextInput
                    ref={textInputRef}
                    style={styles.textInput}
                    placeholderTextColor={Colors.darkGray}
                    value={recognizing ? text + " " + transcript : text}
                    onChangeText={setText}
                    multiline
                    textAlignVertical="top"
                    autoFocus={false}
                  />
                </View>
              </View>

              <View style={styles.captureContainer}>
                {text && !recognizing ? (
                  <View style={styles.inputModalButtons}>
                    <Pressable
                      style={[styles.inputModalButton, styles.saveButton]}
                      onPress={handleSave}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <ActivityIndicator size="small" color={Colors.white} />
                      ) : (
                        <Text style={styles.saveButtonText}>{t("save")}</Text>
                      )}
                    </Pressable>
                  </View>
                ) : (
                  <>
                    <View style={styles.btnContainer}>
                      <Pressable
                        style={styles.actionButton}
                        onPress={() => {
                          if (recognizing) {
                            handleStop();
                          } else {
                            handleStart();
                          }
                        }}
                      >
                        <Animated.View
                          style={[
                            styles.innerButton,
                            {
                              transform: [{ scale: pulse }],
                              borderWidth: recognizing ? 3 : 1.5,
                              borderColor: recognizing
                                ? "rgba(0, 0, 0, 0.6)"
                                : "#ccc",
                            },
                          ]}
                        >
                          <Mic size={28} color="#333" />
                        </Animated.View>
                      </Pressable>
                    </View>
                  </>
                )}
              </View>
            </SafeAreaView>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <LanguagePickerModal
        visible={showLanguagePicker}
        selectedLanguage={locale}
        onClose={() => setShowLanguagePicker(false)}
        onSelectLanguage={handleLanguageChange}
      />
    </>
  );
}

const styles = StyleSheet.create({
  describe: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: "white",
  },
  overlay: {
    flex: 1,
    backgroundColor: "transparent",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.white,
  },
  titleContainer: {
    paddingHorizontal: 12,
  },
  scanFrame: {
    flexGrow: 1,
    flex: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  inputContainer: {
    minHeight: 220,
    width: "100%",
  },
  textInput: {
    fontSize: 24,
    color: Colors.text,
    textAlign: "center",
    textAlignVertical: "top",
    flex: 1,
  },
  fakePlaceholder: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    textAlign: "center",
    color: Colors.darkGray,
    fontSize: 24,
    paddingTop: 8,
  },
  captureContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: 20,
    justifyContent: "center",
    paddingBottom: 15,
  },
  innerButton: {
    width: "100%",
    height: "100%",
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#f5f5f5",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  btnContainer: {
    flexDirection: "column",
    gap: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  inputModalButtons: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
  },
  inputModalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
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

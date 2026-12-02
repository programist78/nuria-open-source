import { router } from "expo-router";
import { ChevronDown } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import Text from "@/components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "@/components/Button";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";
import { LANGUAGES } from "@/constants/languages";
import { t } from "@/const/translations";
import { useLocale } from "@/contexts/LocaleContext";
import { STORAGE_KEY } from "@/store/useOnboardingStore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import MascotHero from "@/components/onboarding/MascotHero";

export default function GetStartedScreen() {
  const insets = useSafeAreaInsets();
  const { locale, setLocale } = useLocale();
  const [showLanguagePicker, setShowLanguagePicker] = useState<boolean>(false);

  const currentLanguage = LANGUAGES.find((lang) => lang.code === locale);

  const handleGetStarted = () => {
    router.push("/onboarding" as any);
  };

  const handleSignIn = () => {
    router.push("/sign-in");
  };

  useEffect(() => {
    const getStoredData = async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      console.log("stored", stored);

      if (!stored) {
        setShowLanguagePicker(true);
      }
    };

    getStoredData();
  }, []);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: ONBOARDING_THEME.background },
      ]}
    >
      <View
        style={[
          styles.safeArea,
          { paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
      >
        <View style={styles.header}>
          <View style={styles.brandChip}>
            <Text style={styles.brandChipText}>{t("appName")}</Text>
          </View>

          <Pressable
            onPress={() => setShowLanguagePicker(true)}
            style={styles.languageButton}
          >
            <Text style={styles.languageFlag}>{currentLanguage?.flag}</Text>
            <Text style={styles.languageText}>{currentLanguage?.label}</Text>
            <ChevronDown
              size={20}
              color={ONBOARDING_THEME.text}
              strokeWidth={2}
            />
          </Pressable>
        </View>

        <View style={styles.content}>
          <View style={styles.copyBlock}>
            {/* <Text style={styles.eyebrow}>{t("getStartedEyebrow")}</Text> */}
            <Text style={styles.title}>{t("getStartedTitle")}</Text>
            <Text style={styles.tagline}>{t("getStartedSubtitle")}</Text>
          </View>

      
           <MascotHero
            variant="support"
            artworkSource={require("@/assets/images/get-started.png")}
          />
        </View>

        <View style={styles.footer}>
          <Button
            title={t("getStarted")}
            onPress={handleGetStarted}
            variant="primary"
          />

          <Pressable onPress={handleSignIn} style={styles.signInButton}>
            <Text style={styles.signInText}>
              {t("alreadyHaveAccount")}{" "}
              <Text style={styles.signInLink}>{t("signIn")}</Text>
            </Text>
          </Pressable>
        </View>
      </View>

      <Modal
        visible={showLanguagePicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLanguagePicker(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowLanguagePicker(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{t("selectLanguage")}</Text>

            <ScrollView style={styles.languageList}>
              {LANGUAGES.map((lang) => (
                <Pressable
                  key={lang.code}
                  onPress={async () => {
                    await setLocale(lang.code);
                    setShowLanguagePicker(false);
                  }}
                  style={({ pressed }) => [
                    styles.languageOption,
                    pressed && styles.languageOptionPressed,
                    locale === lang.code && styles.languageOptionSelected,
                  ]}
                >
                  <Text style={styles.languageOptionFlag}>{lang.flag}</Text>
                  <Text style={styles.languageOptionText}>{lang.label}</Text>
                  {locale === lang.code && (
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
    </View>
  );
}

// Ensure initial state reflects saved locale for correct picker highlighting
// useEffect(() => {
//   (async () => {
//     try {
//       const saved = await localeService.get();
//       const code = saved || "en";
//       i18n.locale = code;
//       setSelectedLanguage(code);
//     } catch (e) {
//       i18n.locale = "en";
//       setSelectedLanguage("en");
//     }
//   })();
// }, []);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandChip: {
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  brandChipText: {
    fontSize: 15,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
  },
  languageButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: ONBOARDING_THEME.surface,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  languageFlag: {
    fontSize: 20,
  },
  languageText: {
    fontSize: 15,
    fontWeight: "600",
    color: ONBOARDING_THEME.text,
  },
  content: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: 28,
    paddingBottom: 20,
    gap: 20,
  },
  copyBlock: {
    gap: 12,
    alignItems: "center",
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: "700",
    color: ONBOARDING_THEME.accentStrong,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
    textAlign: "center",
  },
  tagline: {
    fontSize: 16,
    textAlign: "center",
    color: ONBOARDING_THEME.textMuted,
    lineHeight: 24,
    maxWidth: 320,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    gap: 16,
  },
  signInButton: {
    alignItems: "center",
    paddingVertical: 12,
  },
  signInText: {
    fontSize: 15,
    color: ONBOARDING_THEME.textMuted,
  },
  signInLink: {
    fontWeight: "700",
    textDecorationLine: "underline",
    color: ONBOARDING_THEME.text,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: ONBOARDING_THEME.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    paddingBottom: 40,
    maxHeight: "70%",
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: ONBOARDING_THEME.borderStrong,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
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
    backgroundColor: ONBOARDING_THEME.backgroundAccent,
  },
  languageOptionSelected: {
    backgroundColor: ONBOARDING_THEME.accentSoftest,
  },
  languageOptionFlag: {
    fontSize: 24,
    marginRight: 12,
  },
  languageOptionText: {
    flex: 1,
    fontSize: 17,
    fontWeight: "500",
    color: ONBOARDING_THEME.text,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: ONBOARDING_THEME.accentStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  checkmarkText: {
    fontSize: 14,
    fontWeight: "700",
    color: ONBOARDING_THEME.darkButtonText,
  },
});

import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  StyleSheet,
  View,
  Alert,
  ScrollView,
} from "react-native";
import Text from "@/components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ROUTES } from "@/const/routes";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useRecommendationsStore } from "@/store/useRecommendationsStore";
import {
  getAppropriateDailyRecommendationsQuery,
  DailyRecommendationsType,
} from "@/api/getAppropriateDailyRecommendations";
import { mapOnboardingDataToRecommendationsInput } from "@/utils/onboardingMapper";
import { t } from "@/const/translations";
import MascotHero from "@/components/onboarding/MascotHero";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

const getChecklistItems = () => [
  { id: "calories", label: t("calories"), delay: 1000 },
  { id: "", label: t("carbs"), delay: 2500 },
  { id: "protein", label: t("protein"), delay: 4000 },
  { id: "fats", label: t("fats"), delay: 5000 },
  { id: "health", label: t("healthScore"), delay: 8000 },
];

export default function GeneratingScreen() {
  const insets = useSafeAreaInsets();
  const [completedItems, setCompletedItems] = useState<string[]>([]);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const onboardingData = useOnboardingStore((state) => state.data);
  const setRecommendations = useRecommendationsStore(
    (state) => state.setRecommendations
  );
  const [isDataFetched, setIsDataFetched] = useState(false);
  const CHECKLIST_ITEMS = getChecklistItems();

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const input = mapOnboardingDataToRecommendationsInput(onboardingData);

        const response = await getAppropriateDailyRecommendationsQuery({
          input,
        });

        if (response.data?.getAppropriateDailyRecommendations) {
          const data = response.data.getAppropriateDailyRecommendations;

          // Store recommendations in global store (this will also save to AsyncStorage)
          await setRecommendations(data);
          setIsDataFetched(true);

          // Save recommendations to backend

          console.log("Recommendations fetched and saved:", data);
        }
      } catch (error) {
        console.error("Error fetching recommendations:", error);
        Alert.alert(t("error"), t("failedToGeneratePlan"));
      }
    };

    fetchRecommendations();

    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 8000,
      useNativeDriver: false,
    }).start();

    CHECKLIST_ITEMS.forEach((item) => {
      setTimeout(() => {
        setCompletedItems((prev) => [...prev, item.id]);
      }, item.delay);
    });

    setTimeout(() => {
      router.replace(ROUTES.onboardingCongratulations);
    }, 8000);
  }, []);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 20,
            paddingBottom: insets.bottom + 28,
          },
        ]}
      >
        <View style={styles.content}>
          <Text style={styles.title}>{t("weSettingUp")}</Text>
          <Text style={styles.subtitle}>{t("generatingSubtitle")}</Text>

          <MascotHero
            variant="generate"
            artworkSource={require("@/assets/images/generating.png")}
          />

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <Animated.View
                style={[styles.progressFill, { width: progressWidth }]}
              />
            </View>
          </View>

          <View style={styles.checklist}>
            {CHECKLIST_ITEMS.map((item) => {
              const isCompleted = completedItems.includes(item.id);
              return (
                <View key={item.id} style={styles.checklistItem}>
                  <View
                    style={[
                      styles.checkbox,
                      isCompleted && styles.checkboxCompleted,
                    ]}
                  >
                    {isCompleted && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text
                    style={[
                      styles.checklistText,
                      isCompleted && styles.checklistTextCompleted,
                    ]}
                  >
                    {item.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ONBOARDING_THEME.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  content: {
    width: "100%",
    alignItems: "center",
    gap: 18,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
    textAlign: "center",
    lineHeight: 40,
  },
  subtitle: {
    fontSize: 17,
    lineHeight: 25,
    color: ONBOARDING_THEME.textMuted,
    textAlign: "center",
  },
  progressContainer: {
    width: "100%",
  },
  progressBar: {
    height: 12,
    backgroundColor: ONBOARDING_THEME.progressTrack,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: ONBOARDING_THEME.accent,
  },
  checklist: {
    width: "100%",
    gap: 14,
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  checklistItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: ONBOARDING_THEME.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    backgroundColor: ONBOARDING_THEME.backgroundSoft,
  },
  checkboxCompleted: {
    borderColor: ONBOARDING_THEME.accent,
    backgroundColor: ONBOARDING_THEME.accent,
  },
  checkmark: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  checklistText: {
    fontSize: 17,
    fontWeight: "600",
    color: ONBOARDING_THEME.textMuted,
  },
  checklistTextCompleted: {
    color: ONBOARDING_THEME.text,
  },
});

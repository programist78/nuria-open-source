import { router } from "expo-router";
import { useState, useEffect } from "react";
import { Heart, Edit2, ScanLine, Flame, ChartPie, HeartPulse } from "lucide-react-native";
import {
  ScrollView,
  StyleSheet,
  View,
  Pressable,
  TextInput,
  Modal,
  Linking,
} from "react-native";
import Text from "@/components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Button from "@/components/Button";
import Colors from "@/constants/colors";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { useRecommendationsStore } from "@/store/useRecommendationsStore";
import { ROUTES } from "@/const/routes";
import Icon from "@/components/Icon";
import { t } from "@/const/translations";
import { DailyRecommendationsType } from "@/api/getAppropriateDailyRecommendations";
import MascotHero from "@/components/onboarding/MascotHero";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

export default function CongratulationsScreen() {
  const insets = useSafeAreaInsets();
  const data = useOnboardingStore((state) => state.data);
  const recommendations = useRecommendationsStore(
    (state) => state.recommendations
  );
  const loadRecommendations = useRecommendationsStore(
    (state) => state.loadRecommendations
  );

  const loadData = useOnboardingStore((state) => state.loadData);
  const setRecommendations = useRecommendationsStore(
    (state) => state.setRecommendations
  );


  const [editingMacro, setEditingMacro] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState<string>("");

  // Use recommendations from API, fallback to calculated values if not available
  const getInitialPlan = () => {
    if (recommendations) {
      return {
        calories: recommendations.calories,
        protein: recommendations.protein,
        fats: recommendations.fats,
        carbs: recommendations.carbs,
        healthScore: recommendations.healthScore,
      };
    }

    // Fallback calculation
    const age = data.birthDate
      ? new Date().getFullYear() - data.birthDate.getFullYear()
      : 25;
    const weight = data.weightKg || 70;
    const height = data.heightCm || 170;

    let bmr = 0;
    if (data.gender === "male") {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }

    const activityMultipliers = {
      "0-2": 1.2,
      "3-5": 1.55,
      "6+": 1.725,
    } as const;
    const activityMultiplier =
      activityMultipliers[data.workoutFrequency || "0-2"];

    let tdee = bmr * activityMultiplier;

    if (data.goal === "lose") {
      tdee -= 500;
    } else if (data.goal === "gain") {
      tdee += 500;
    }

    const calories = Math.round(tdee);
    const protein = Math.round(weight * 2);
    const fats = Math.round((calories * 0.25) / 9);
    const carbs = Math.round((calories - protein * 4 - fats * 9) / 4);

    return { calories, protein, fats, carbs, healthScore: 7 };
  };

  const [plan, setPlan] = useState(getInitialPlan());

  // Update plan when recommendations change
  useEffect(() => {
    if (recommendations) {
      setPlan({
        calories: recommendations.calories,
        protein: recommendations.protein,
        fats: recommendations.fats,
        carbs: recommendations.carbs,
        healthScore: recommendations.healthScore,
      });
    }
  }, [recommendations]);

  const handleEdit = (macro: string, currentValue: number) => {
    setEditingMacro(macro);
    setTempValue(currentValue.toString());
  };

  const handleSave = () => {
    if (editingMacro && tempValue) {
      const updatedPlan = { ...plan, [editingMacro]: parseInt(tempValue) || 0 };
      setPlan(updatedPlan);

      const finalData: DailyRecommendationsType = {
        calories: updatedPlan.calories,
        protein: updatedPlan.protein,
        fats: updatedPlan.fats,
        carbs: updatedPlan.carbs,
        healthScore: updatedPlan.healthScore,

        fiber: recommendations?.fiber ?? 0,
        sugar: recommendations?.sugar ?? 0,
        sodium: recommendations?.sodium ?? 0,
      };

      setRecommendations(finalData);

      // setRecommendations({
      //   ...recommendations,
      //   ...updatedPlan,
      // });
    }

    setEditingMacro(null);
    setTempValue("");
  };

  const handleFinish = () => {
    router.push(ROUTES.onboardingSaveProgress);
  };

  useEffect(() => {
    if (!data.goalWeightKg || !data.goal || !data.birthDate || !data.gender) {
      loadData();
    }

    if (!recommendations) {
      loadRecommendations();
    }
  }, []);

  return (
    <View
      style={[styles.container, { paddingTop: insets.top, paddingBottom: 10 }]}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          {/* <MascotHero
            variant="plan"
            artworkSource={require("@/assets/images/congratulations.jpg")}
          /> */}
          <Text style={styles.kicker}>{t("yourPlanIsReady")}</Text>
          <Text style={styles.title}>{t("congratulationsPlanReady")}</Text>
        </View>

        <View style={styles.goalSection}>
          <Text style={styles.goalTitle}>
            {data.goal === "lose" || data.goal === "gain"
              ? t("youShouldReach")
              : t("youShouldMaintain")}
          </Text>
          <Text style={styles.goalValue}>
            {data.goalWeightKg
              ? data.unitSystem === "metric"
                ? `${data.goalWeightKg.toFixed(1)} ${t("kg")}`
                : `${(data.goalWeightKg * 2.20462).toFixed(1)} ${t("lb")}`
              : data.weightKg
              ? data.unitSystem === "metric"
                ? `${data.weightKg.toFixed(1)} ${t("kg")}`
                : `${(data.weightKg * 2.20462).toFixed(1)} ${t("lb")}`
              : t("notSet")}
          </Text>
        </View>

        <View style={styles.dailySection}>
          <Text style={styles.dailySectionTitle}>
            {t("dailyRecommendation")}
          </Text>
          <Text style={styles.dailySectionSubtitle}>
            {t("youCanEditAnytime")}
          </Text>

          <View style={styles.macrosGrid}>
            <Pressable
              style={styles.macroCard}
              onPress={() => handleEdit("calories", plan.calories)}
            >
              <View style={styles.macroHeader}>
                <Icon
                  name="calories"
                  size={16}
                  color={Colors.primary}
                  strokeWidth={2}
                />
                <Text style={styles.macroLabel}>{t("calories")}</Text>
              </View>
              <View style={styles.circleContainer}>
                <View style={[styles.circle, styles.caloriesCircle]}>
                  <Text style={styles.circleValue}>
                    {plan.calories.toFixed(0)}
                  </Text>
                </View>
              </View>
              <View style={styles.editIconContainer}>
                <Edit2 size={16} color={Colors.text} strokeWidth={2} />
              </View>
            </Pressable>

            <Pressable
              style={styles.macroCard}
              onPress={() => handleEdit("carbs", plan.carbs)}
            >
              <View style={styles.macroHeader}>
                <Icon
                  name="carbs"
                  size={16}
                  color={Colors.carbs}
                  strokeWidth={2}
                />
                <Text style={styles.macroLabel}>{t("carbs")}</Text>
              </View>
              <View style={styles.circleContainer}>
                <View style={[styles.circle, styles.carbsCircle]}>
                  <Text style={styles.circleValue}>
                    {plan.carbs.toFixed(0)}
                    <Text style={styles.circleUnit}>{t("g")}</Text>
                  </Text>
                </View>
              </View>
              <View style={styles.editIconContainer}>
                <Edit2 size={16} color={Colors.text} strokeWidth={2} />
              </View>
            </Pressable>

            <Pressable
              style={styles.macroCard}
              onPress={() => handleEdit("protein", plan.protein)}
            >
              <View style={styles.macroHeader}>
                <Icon
                  name="protein"
                  size={16}
                  color={Colors.protein}
                  strokeWidth={2}
                />
                <Text style={styles.macroLabel}>{t("protein")}</Text>
              </View>
              <View style={styles.circleContainer}>
                <View style={[styles.circle, styles.proteinCircle]}>
                  <Text style={styles.circleValue}>
                    {plan.protein.toFixed(0)}
                    <Text style={styles.circleUnit}>{t("g")}</Text>
                  </Text>
                </View>
              </View>
              <View style={styles.editIconContainer}>
                <Edit2 size={16} color={Colors.text} strokeWidth={2} />
              </View>
            </Pressable>

            <Pressable
              style={styles.macroCard}
              onPress={() => handleEdit("fats", plan.fats)}
            >
              <View style={styles.macroHeader}>
                <Icon name="fats" size={16} strokeWidth={2} />
                <Text style={styles.macroLabel}>{t("fats")}</Text>
              </View>
              <View style={styles.circleContainer}>
                <View style={[styles.circle, styles.fatsCircle]}>
                  <Text style={styles.circleValue}>
                    {plan.fats.toFixed(0)}
                    <Text style={styles.circleUnit}>{t("g")}</Text>
                  </Text>
                </View>
              </View>
              <View style={styles.editIconContainer}>
                <Edit2 size={16} color={Colors.text} strokeWidth={2} />
              </View>
            </Pressable>
          </View>
        </View>

        <View style={styles.healthScoreSection}>
          <View style={styles.healthScoreCard}>
            <View style={styles.healthScoreIcon}>
              <Heart size={20} color="#FF6B9D" strokeWidth={2} />
            </View>
            <Text style={styles.healthScoreLabel}>{t("healthScore")}</Text>
            <Text style={styles.healthScoreValue}>
              {plan.healthScore || 70}/100
            </Text>
            <View style={styles.healthScoreBar}>
              <View
                style={[
                  styles.healthScoreBarFilled,
                  { width: `${((plan.healthScore || 70) / 100) * 100}%` },
                ]}
              />
            </View>
          </View>
        </View>

        <View style={styles.goalsSection}>
          <Text style={styles.goalsSectionTitle}>{t("howToReachGoals")}</Text>

          <View style={styles.goalItem}>
            <View style={styles.goalIconContainer}>
              <HeartPulse size={28} color={ONBOARDING_THEME.accentStrong} />
            </View>
            <Text style={styles.goalItemText}>{t("useHealthScores")}</Text>
          </View>

          <View style={styles.goalItem}>
            <View style={styles.goalIconContainer}>
              <ScanLine size={28} color={ONBOARDING_THEME.accentStrong} />
            </View>
            <Text style={styles.goalItemText}>{t("trackYourFood")}</Text>
          </View>

          <View style={styles.goalItem}>
            <View style={styles.goalIconContainer}>
              <Flame size={28} color={ONBOARDING_THEME.accentStrong} />
            </View>
            <Text style={styles.goalItemText}>{t("followDailyCalorie")}</Text>
          </View>

          <View style={styles.goalItem}>
            <View style={styles.goalIconContainer}>
              <ChartPie size={28} color={ONBOARDING_THEME.accentStrong} />
            </View>
            <Text style={styles.goalItemText}>{t("balanceMacros")}</Text>
          </View>
        </View>

        <View style={styles.sourcesSection}>
          <Text style={styles.sourcesTitle}>{t("planBasedOnSources")}</Text>
          <View style={styles.sourcesLinkList}>
            <Pressable
              onPress={() =>
                Linking.openURL(
                  "https://www.healthline.com/health/what-is-basal-metabolic-rate"
                )
              }
            >
              <Text style={styles.sourceLink}>
                • {t("sourceBasalMetabolicRate")}
              </Text>
            </Pressable>
            <Pressable
              onPress={() =>
                Linking.openURL(
                  "https://www.health.harvard.edu/staying-healthy/calorie-counting-made-easy"
                )
              }
            >
              <Text style={styles.sourceLink}>
                • {t("sourceCalorieCountingHarvard")}
              </Text>
            </Pressable>
            <Pressable
              onPress={() =>
                Linking.openURL("https://pubmed.ncbi.nlm.nih.gov/28630601/")
              }
            >
              <Text style={styles.sourceLink}>
                • {t("sourceInternationalSocietySportsNutrition")}
              </Text>
            </Pressable>
            <Pressable
              onPress={() =>
                Linking.openURL(
                  "https://www.nhlbi.nih.gov/files/docs/guidelines/ob_gdlns.pdf"
                )
              }
            >
              <Text style={styles.sourceLink}>
                • {t("sourceNationalInstitutesHealth")}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingBottom:  insets.bottom,
          },
        ]}
      >
        <Button title={t("letsGetStarted")} onPress={handleFinish} />
      </View>

      <Modal
        visible={editingMacro !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingMacro(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setEditingMacro(null)}
        >
          <Pressable
            style={styles.modalContent}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={styles.modalTitle}>
              {t("edit")} {editingMacro ? t(editingMacro) : ""}
            </Text>
            <TextInput
              style={styles.modalInput}
              value={tempValue}
              onChangeText={setTempValue}
              keyboardType="numeric"
              placeholder={t("enterValue")}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setEditingMacro(null)}
              >
                <Text style={styles.modalButtonText}>{t("cancel")}</Text>
              </Pressable>
              <Pressable
                style={[styles.modalButton, styles.modalButtonSave]}
                onPress={handleSave}
              >
                <Text
                  style={[styles.modalButtonText, styles.modalButtonSaveText]}
                >
                  {t("save")}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ONBOARDING_THEME.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 120,
  },
  header: {
    alignItems: "center",
    marginBottom: 32,
  },
  kicker: {
    marginTop: 18,
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: ONBOARDING_THEME.accentStrong,
  },
  title: {
    fontSize: 31,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
    textAlign: "center",
    lineHeight: 38,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: "47%",
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.darkGray,
  },
  tipsContainer: {
    gap: 12,
  },
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  tipIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  tipText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    lineHeight: 22,
  },
  sourcesSection: {
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 24,
    padding: 20,
    marginTop: 8,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  sourcesTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
    marginBottom: 8,
  },
  sourcesList: {
    fontSize: 13,
    fontWeight: "500",
    color: Colors.darkGray,
    lineHeight: 20,
  },
  sourcesLinkList: {
    marginTop: 12,
    gap: 8,
  },
  sourceLink: {
    fontSize: 13,
    fontWeight: "500",
    color: ONBOARDING_THEME.textMuted,
    lineHeight: 20,
    textDecorationLine: "underline",
  },
  footer: {
    position: "absolute" as const,
    bottom: 0,
    left: 24,
    right: 24,
    backgroundColor: ONBOARDING_THEME.background,
    paddingTop: 10,
    paddingBottom: 10,
  },
  goalSection: {
    alignItems: "center",
    marginBottom: 32,
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 28,
    paddingVertical: 22,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  goalTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: ONBOARDING_THEME.textMuted,
    marginBottom: 8,
  },
  goalValue: {
    fontSize: 28,
    fontWeight: "800",
    color: ONBOARDING_THEME.text,
  },
  dailySection: {
    marginBottom: 32,
  },
  dailySectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
    marginBottom: 4,
  },
  dailySectionSubtitle: {
    fontSize: 14,
    fontWeight: "400",
    color: ONBOARDING_THEME.textMuted,
    marginBottom: 20,
  },
  macrosGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  macroCard: {
    width: "48%",
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 24,
    padding: 16,
    position: "relative" as const,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  macroHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  fireIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  carbsIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  proteinIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  fatsIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  macroLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: ONBOARDING_THEME.text,
  },
  circleContainer: {
    alignItems: "center",
    marginBottom: 12,
  },
  circle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 8,
  },
  caloriesCircle: {
    borderColor: ONBOARDING_THEME.accentStrong,
    backgroundColor: ONBOARDING_THEME.backgroundSoft,
  },
  carbsCircle: {
    borderColor: ONBOARDING_THEME.accentStrong,
    backgroundColor: ONBOARDING_THEME.backgroundSoft,
  },
  proteinCircle: {
    borderColor: ONBOARDING_THEME.accentStrong,
    backgroundColor: ONBOARDING_THEME.backgroundSoft,
  },
  fatsCircle: {
    borderColor: ONBOARDING_THEME.accentStrong,
    backgroundColor: ONBOARDING_THEME.backgroundSoft,
  },
  circleValue: {
    fontSize: 24,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
  },
  circleUnit: {
    fontSize: 18,
    fontWeight: "600",
    color: ONBOARDING_THEME.textMuted,
  },
  editIconContainer: {
    position: "absolute" as const,
    bottom: 16,
    right: 16,
  },
  healthScoreSection: {
    marginBottom: 32,
  },
  healthScoreCard: {
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 24,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  healthScoreIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: ONBOARDING_THEME.accentSoftest,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  healthScoreLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: ONBOARDING_THEME.text,
    flex: 1,
  },
  healthScoreValue: {
    fontSize: 18,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
    marginRight: 12,
  },
  healthScoreBar: {
    width: 80,
    height: 8,
    backgroundColor: ONBOARDING_THEME.progressTrack,
    borderRadius: 4,
    overflow: "hidden",
  },
  healthScoreBarFilled: {
    height: "100%",
    backgroundColor: ONBOARDING_THEME.accent,
    borderRadius: 4,
  },
  goalsSection: {
    marginBottom: 32,
  },
  goalsSectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
    marginBottom: 16,
  },
  goalItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  goalIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: ONBOARDING_THEME.accentSoftest,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  goalItemText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: ONBOARDING_THEME.text,
    lineHeight: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "80%",
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 20,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
    marginBottom: 16,
    textTransform: "capitalize",
  },
  modalInput: {
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 20,
    color: ONBOARDING_THEME.text,
    backgroundColor: ONBOARDING_THEME.backgroundSoft,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  modalButtonCancel: {
    backgroundColor: ONBOARDING_THEME.surfaceMuted,
  },
  modalButtonSave: {
    backgroundColor: ONBOARDING_THEME.accent,
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: ONBOARDING_THEME.text,
  },
  modalButtonSaveText: {
    color: "#FFFFFF",
  },
});

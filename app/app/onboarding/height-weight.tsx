import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import Text from "@/components/Text";
import Button from "@/components/Button";
import WheelPicker from "@/components/WheelPicker";
import OnboardingLayout from "@/components/OnboardingLayout";
import { UnitSystem } from "@/types/onboarding";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

const generateRange = (start: number, end: number, suffix: string = "") => {
  const arr: string[] = [];
  for (let i = start; i <= end; i++) {
    arr.push(`${i}${suffix}`);
  }
  return arr;
};

const feetOptions = generateRange(2, 8, " ft");
const inchesOptions = generateRange(0, 11, " in");
const poundsOptions = generateRange(80, 500, " lb");
const cmOptions = generateRange(100, 250, " cm");
const kgOptions = generateRange(30, 200, " kg");

export default function HeightWeightScreen() {
  const data = useOnboardingStore((state) => state.data);
  const updateData = useOnboardingStore((state) => state.updateData);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const [heightFtIndex, setHeightFtIndex] = useState<number>(3); // 5 ft
  const [heightInIndex, setHeightInIndex] = useState<number>(6); // 6 in (5'6")
  const [heightCmIndex, setHeightCmIndex] = useState<number>(70); // 170 cm
  const [weightLbsIndex, setWeightLbsIndex] = useState<number>(70); // 150 lbs
  const [weightKgIndex, setWeightKgIndex] = useState<number>(40); // 70 kg

  const isMetric = data.unitSystem === "metric";

  const handleSystemChange = (system: UnitSystem) => {
    updateData({ unitSystem: system });
  };

  const handleContinue = useNavigationGuard(() => {
    if (isMetric) {
      const height = 100 + heightCmIndex;
      const weight = 30 + weightKgIndex;
      updateData({ heightCm: height, weightKg: weight });
    } else {
      const ft = 2 + heightFtIndex;
      const inches = heightInIndex;
      const totalInches = ft * 12 + inches;
      const height = totalInches * 2.54;
      const lbs = 80 + weightLbsIndex;
      const weight = lbs * 0.453592;
      updateData({ heightCm: height, weightKg: weight });
    }

    nextStep();
    router.push(ROUTES.onboardingBirthdate);
  });

  return (
    <OnboardingLayout
      title={t("heightAndWeight")}
      subtitle={t("thisWillBeUsedToCalibrate")}

      footer={<Button title={t("continue")} onPress={handleContinue} />}
      scrollEnabled={false}
    >
      <View style={styles.systemToggle}>
        <Pressable
          onPress={() => handleSystemChange("imperial")}
          style={[styles.systemButton, !isMetric && styles.systemButtonActive]}
        >
          <Text
            style={[
              styles.systemButtonText,
              !isMetric && styles.systemButtonTextActive,
            ]}
          >
            {t("imperial")}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => handleSystemChange("metric")}
          style={[styles.systemButton, isMetric && styles.systemButtonActive]}
        >
          <Text
            style={[
              styles.systemButtonText,
              isMetric && styles.systemButtonTextActive,
            ]}
          >
            {t("metric")}
          </Text>
        </Pressable>
      </View>

      <View style={styles.pickerRow}>
        <View style={styles.pickerSection}>
          <Text style={styles.pickerLabel}>{t("height")}</Text>
          <View style={styles.pickerGroup}>
            {isMetric ? (
              <WheelPicker
                options={cmOptions}
                selectedIndex={heightCmIndex}
                onSelect={setHeightCmIndex}
              />
            ) : (
              <>
                <WheelPicker
                  options={feetOptions}
                  selectedIndex={heightFtIndex}
                  onSelect={setHeightFtIndex}
                />
                <WheelPicker
                  options={inchesOptions}
                  selectedIndex={heightInIndex}
                  onSelect={setHeightInIndex}
                />
              </>
            )}
          </View>
        </View>

        <View style={styles.pickerSection}>
          <Text style={styles.pickerLabel}>{t("weight")}</Text>
          <View style={styles.pickerGroup}>
            {isMetric ? (
              <WheelPicker
                options={kgOptions}
                selectedIndex={weightKgIndex}
                onSelect={setWeightKgIndex}
              />
            ) : (
              <WheelPicker
                options={poundsOptions}
                selectedIndex={weightLbsIndex}
                onSelect={setWeightLbsIndex}
              />
            )}
          </View>
        </View>
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  systemToggle: {
    flexDirection: "row",
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 18,
    padding: 6,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
    marginBottom: 32,
  },
  systemButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },
  systemButtonActive: {
    backgroundColor: ONBOARDING_THEME.accentSoft,
    shadowColor: ONBOARDING_THEME.accentStrong,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 2,
  },
  systemButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: ONBOARDING_THEME.textMuted,
  },
  systemButtonTextActive: {
    color: ONBOARDING_THEME.text,
  },
  pickerRow: {
    flexDirection: "row",
    gap: 16,
    marginTop: 16,
  },
  pickerSection: {
    flex: 1,
  },
  pickerLabel: {
    fontSize: 17,
    fontWeight: "600",
    color: ONBOARDING_THEME.text,
    marginBottom: 12,
  },
  pickerGroup: {
    flexDirection: "row",
    gap: 8,
  },
});

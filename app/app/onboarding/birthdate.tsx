import { router } from "expo-router";
import { useState } from "react";
import {
  StyleSheet,
  View,
} from "react-native";
import Button from "@/components/Button";
import WheelPicker from "@/components/WheelPicker";
import OnboardingLayout from "@/components/OnboardingLayout";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";

const getMonths = () => [
  t("january"),
  t("february"),
  t("march"),
  t("april"),
  t("may"),
  t("june"),
  t("july"),
  t("august"),
  t("september"),
  t("october"),
  t("november"),
  t("december"),
];

const generateDays = () => {
  const arr: number[] = [];
  for (let i = 1; i <= 31; i++) {
    arr.push(i);
  }
  return arr;
};

const generateYears = () => {
  const currentYear = new Date().getFullYear();
  const arr: number[] = [];
  for (let i = currentYear; i >= 1920; i--) {
    arr.push(i);
  }
  return arr;
};

const days = generateDays();
const years = generateYears();

export default function BirthdateScreen() {
  const data = useOnboardingStore((state) => state.data);
  const updateData = useOnboardingStore((state) => state.updateData);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  // Default to age 25 (current year - 25)
  const currentYear = new Date().getFullYear();
  const defaultAge = 25;
  const defaultYearIndex = years.findIndex(
    (y) => y === currentYear - defaultAge
  );

  const [monthIndex, setMonthIndex] = useState<number>(0);
  const [dayIndex, setDayIndex] = useState<number>(14); // 15th day
  const [yearIndex, setYearIndex] = useState<number>(
    defaultYearIndex >= 0 ? defaultYearIndex : 25
  );

  const handleContinue = useNavigationGuard(() => {
    const month = monthIndex;
    const day = days[dayIndex];
    const year = years[yearIndex];

    const birthDate = new Date(year, month, day);

    updateData({ birthDate });
    nextStep();
    if (data.goal === "lose" || data.goal === "gain") {
      router.push(ROUTES.onboardingDesiredWeight);
      return;
    }

    router.push(ROUTES.onboardingObstacle);
  });

  const months = getMonths();

  return (
    <OnboardingLayout
      title={t("whenWereYouBorn")}
      subtitle={t("thisWillBeUsedToCalibrate")}
      footer={<Button title={t("continue")} onPress={handleContinue} />}
      scrollEnabled={false}
    >
      <View style={styles.pickerRow}>
        <WheelPicker
          variant="birthdate"
          options={months}
          selectedIndex={monthIndex}
          onSelect={setMonthIndex}
        />
        <WheelPicker
          variant="birthdate"
          options={days}
          selectedIndex={dayIndex}
          onSelect={setDayIndex}
        />
        <WheelPicker
          variant="birthdate"
          options={years}
          selectedIndex={yearIndex}
          onSelect={setYearIndex}
        />
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  pickerRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
});

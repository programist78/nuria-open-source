import { router } from "expo-router";
import { useRef, useState, useEffect } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  Pressable,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";
import Text from "@/components/Text";
import Button from "@/components/Button";
import OnboardingLayout from "@/components/OnboardingLayout";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

const ITEM_HEIGHT = 60;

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

interface PickerProps {
  options: (string | number)[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

function Picker({ options, selectedIndex, onSelect }: PickerProps) {
  const scrollRef = useRef<ScrollView>(null);

  // Scroll to initial position on mount
  useEffect(() => {
    setTimeout(() => {
      scrollRef.current?.scrollTo({
        y: selectedIndex * ITEM_HEIGHT,
        animated: false,
      });
    }, 100);
  }, []);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / ITEM_HEIGHT);
    if (index !== selectedIndex && index >= 0 && index < options.length) {
      onSelect(index);
    }
  };

  const handleMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / ITEM_HEIGHT);
    scrollRef.current?.scrollTo({
      y: index * ITEM_HEIGHT,
      animated: true,
    });
  };

  return (
    <View style={styles.pickerContainer}>
      <View style={styles.pickerHighlight} />
      <ScrollView
        ref={scrollRef}
        style={styles.pickerScroll}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        onScroll={handleScroll}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingVertical: ITEM_HEIGHT * 2,
        }}
      >
        {options.map((option, index) => (
          <Pressable
            key={index}
            style={styles.pickerItem}
            onPress={() => {
              onSelect(index);
              scrollRef.current?.scrollTo({
                y: index * ITEM_HEIGHT,
                animated: true,
              });
            }}
          >
            <Text
              style={[
                styles.pickerItemText,
                index === selectedIndex && styles.pickerItemTextActive,
              ]}
            >
              {option}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

export default function BirthdateScreen() {
  const data = useOnboardingStore((state) => state.data);
  const progress = useOnboardingStore((state) => state.progress);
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
        <Picker
          options={months}
          selectedIndex={monthIndex}
          onSelect={setMonthIndex}
        />
        <Picker
          options={days}
          selectedIndex={dayIndex}
          onSelect={setDayIndex}
        />
        <Picker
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
  pickerContainer: {
    flex: 1,
    height: ITEM_HEIGHT * 5,
    position: "relative",
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  pickerHighlight: {
    position: "absolute",
    top: ITEM_HEIGHT * 2,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    backgroundColor: "rgba(255, 127, 136, 0.18)",
    borderRadius: 16,
    zIndex: 0,
    pointerEvents: "none",
  },
  pickerScroll: {
    flex: 1,
    zIndex: 1,
  },
  pickerItem: {
    height: ITEM_HEIGHT,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  pickerItemText: {
    fontSize: 18,
    fontWeight: "500",
    color: ONBOARDING_THEME.textMuted,
  },
  pickerItemTextActive: {
    fontSize: 22,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
  },
});

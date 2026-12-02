import { router } from "expo-router";
import { useRef, useState, useEffect } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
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

const ITEM_HEIGHT = 50;

const generateRange = (start: number, end: number, suffix: string = "") => {
  const arr: string[] = [];
  for (let i = start; i <= end; i++) {
    arr.push(`${i}${suffix}`);
  }
  return arr;
};

const poundsOptions = generateRange(80, 500, " lbs");
const kgOptions = generateRange(30, 200, " kg");

interface PickerProps {
  options: string[];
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

export default function DesiredWeightScreen() {
  const data = useOnboardingStore((state) => state.data);
  const updateData = useOnboardingStore((state) => state.updateData);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const isMetric = data.unitSystem === "metric";
  const isGain = data.goal === "gain";

  // Calculate default selected index based on current weight
  const getDefaultIndex = () => {
    if (!data.weightKg) return isMetric ? 45 : 90;

    if (isMetric) {
      const defaultKg = isGain
        ? data.weightKg + 5
        : Math.max(30, data.weightKg - 5);
      return Math.min(
        Math.max(Math.round(defaultKg - 30), 0),
        kgOptions.length - 1
      );
    } else {
      const lbs = data.weightKg * 2.20462;
      const defaultLbs = isGain ? lbs + 10 : Math.max(80, lbs - 10);
      return Math.min(
        Math.max(Math.round(defaultLbs - 80), 0),
        poundsOptions.length - 1
      );
    }
  };

  const [weightIndex, setWeightIndex] = useState<number>(getDefaultIndex());

  const handleContinue = useNavigationGuard(() => {
    let goalWeightKg: number;

    if (isMetric) {
      goalWeightKg = 30 + weightIndex;
    } else {
      const lbs = 80 + weightIndex;
      goalWeightKg = lbs * 0.453592;
    }

    updateData({ goalWeightKg });
    nextStep();
    router.push(ROUTES.onboardingRealisticTarget);
  });

  const getDisplayWeight = () => {
    if (isMetric) {
      return `${30 + weightIndex} kg`;
    } else {
      return `${(80 + weightIndex).toFixed(1)} lbs`;
    }
  };

  return (
    <OnboardingLayout
      title={t("whatIsYourDesiredWeight")}
      footer={<Button title={t("continue")} onPress={handleContinue} />}
    >
      <View style={styles.labelContainer}>
        <Text style={styles.value}>{getDisplayWeight()}</Text>
      </View>

      <View style={styles.pickerWrapper}>
        <Picker
          options={isMetric ? kgOptions : poundsOptions}
          selectedIndex={weightIndex}
          onSelect={setWeightIndex}
        />
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  labelContainer: {
    alignItems: "center",
    marginTop: 32,
    marginBottom: 24,
  },
  label: {
    fontSize: 17,
    fontWeight: "600",
    color: ONBOARDING_THEME.textMuted,
    marginBottom: 12,
  },
  value: {
    fontSize: 48,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
  },
  pickerWrapper: {
    flex: 1,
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
    fontSize: 17,
    fontWeight: "500",
    color: ONBOARDING_THEME.textMuted,
  },
  pickerItemTextActive: {
    fontSize: 24,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
  },
});

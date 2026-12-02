import { useEffect, useRef } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import Text from "@/components/Text";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

const variants = {
  birthdate: { itemHeight: 60, fontSize: 18, selectedFontSize: 22 },
  desiredWeight: { itemHeight: 50, fontSize: 17, selectedFontSize: 24 },
  measurement: { itemHeight: 50, fontSize: 17, selectedFontSize: 20 },
} as const;

interface WheelPickerProps {
  variant?: keyof typeof variants;
  options: (string | number)[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export default function WheelPicker({
  options,
  selectedIndex,
  onSelect,
  variant = "measurement",
}: WheelPickerProps) {
  const { itemHeight, fontSize, selectedFontSize } = variants[variant];
  const optionCount = variant === "measurement" ? options.length : undefined;
  const selection = useRef({ selectedIndex, itemHeight });
  selection.current = { selectedIndex, itemHeight };
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    const { selectedIndex: index, itemHeight: height } = selection.current;
    setTimeout(() => {
      scrollRef.current?.scrollTo({
        y: index * height,
        animated: false,
      });
    }, 100);
  }, [optionCount]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / itemHeight);
    if (index !== selectedIndex && index >= 0 && index < options.length) {
      onSelect(index);
    }
  };

  const handleMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / itemHeight);
    scrollRef.current?.scrollTo({
      y: index * itemHeight,
      animated: true,
    });
  };

  return (
    <View style={[styles.pickerContainer, { height: itemHeight * 5 }]}>
      <View
        style={[
          styles.pickerHighlight,
          { top: itemHeight * 2, height: itemHeight },
        ]}
      />
      <ScrollView
        ref={scrollRef}
        style={styles.pickerScroll}
        showsVerticalScrollIndicator={false}
        snapToInterval={itemHeight}
        decelerationRate="fast"
        onScroll={handleScroll}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingVertical: itemHeight * 2,
        }}
      >
        {options.map((option, index) => (
          <Pressable
            key={index}
            style={[styles.pickerItem, { height: itemHeight }]}
            onPress={() => {
              onSelect(index);
              scrollRef.current?.scrollTo({
                y: index * itemHeight,
                animated: true,
              });
            }}
          >
            <Text
              style={[
                styles.pickerItemText,
                { fontSize },
                index === selectedIndex && [
                  styles.pickerItemTextActive,
                  { fontSize: selectedFontSize },
                ],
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

const styles = StyleSheet.create({
  pickerContainer: {
    flex: 1,
    position: "relative",
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  pickerHighlight: {
    position: "absolute",
    left: 0,
    right: 0,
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
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  pickerItemText: {
    fontWeight: "500",
    color: ONBOARDING_THEME.textMuted,
  },
  pickerItemTextActive: {
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
  },
});

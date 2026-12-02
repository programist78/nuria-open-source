import {
  View,
  StyleSheet,
  Pressable,
  ScrollView,
  Dimensions,
} from "react-native";
import { useEffect, useRef } from "react";
import Text from "@/components/Text";
import Colors from "@/constants/colors";

interface DaysSelectorProps {
  days: string[];
  dates: number[];
  selectedIndex: number;
  onSelectDay: (index: number) => void;
}

const SCREEN_WIDTH = Dimensions.get("window").width;

export default function DaysSelector({
  days,
  dates,
  selectedIndex,
  onSelectDay,
}: DaysSelectorProps) {
  const scrollViewRef = useRef<ScrollView>(null);
  const itemLayouts = useRef<{ x: number; width: number }[]>([]);

  useEffect(() => {
    const scrollToSelected = () => {
      const layout = itemLayouts.current[selectedIndex];
      if (layout && scrollViewRef.current) {
        const offset = layout.x + layout.width / 2 - SCREEN_WIDTH / 2;
        scrollViewRef.current.scrollTo({
          x: Math.max(0, offset),
          animated: true,
        });
      } else {
        requestAnimationFrame(scrollToSelected);
      }
    };
    scrollToSelected();
  }, [selectedIndex]);

  return (
    <ScrollView
      ref={scrollViewRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.daysSelector}
      style={styles.scrollView}
    >
      {days.map((day, index) => {
        const isSelected = index === selectedIndex;
        return (
          <Pressable
            key={index}
            style={styles.dayContainer}
            onPress={() => onSelectDay(index)}
            onLayout={(event) => {
              const { x, width } = event.nativeEvent.layout;
              itemLayouts.current[index] = { x, width };
            }}
          >
            <Text
              style={[styles.dayLabel, isSelected && styles.dayLabelActive]}
            >
              {day}
            </Text>
            <View
              style={[styles.dayCircle, isSelected && styles.dayCircleSelected]}
            >
              <Text
                style={[
                  styles.dayNumber,
                  isSelected && styles.dayNumberSelected,
                ]}
              >
                {dates[index]}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
  },
  daysSelector: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 24,
    justifyContent: "space-between",
  },
  dayContainer: {
    alignItems: "center",
    gap: 8,
  },
  dayLabel: {
    fontSize: 13,
    fontWeight: "500",
    color: Colors.textSecondary,
  },
  dayLabelActive: {
    color: Colors.text,
    fontWeight: "600",
  },
  dayCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
  dayCircleSelected: {
    backgroundColor: Colors.text,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  dayNumberSelected: {
    color: Colors.white,
    fontWeight: "700",
  },
});

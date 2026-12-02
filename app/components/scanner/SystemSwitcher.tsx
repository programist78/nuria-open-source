import { SystemMode } from "@/app/(tabs)/scanner";
import React, { useEffect } from "react";
import {
  Text,
  Pressable,
  View,
  StyleSheet,
  LayoutChangeEvent,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

type SystemSwitcherProps = {
  options: SystemMode[];
  labels: string[];
  value: SystemMode;
  onChange: (value: SystemMode) => void;
  isLoading: boolean;
};

export default function SystemSwitcher({
  options,
  labels,
  value,
  onChange,
  isLoading,
}: SystemSwitcherProps) {
  const [layout, setLayout] = React.useState<{ width: number; height: number }>(
    { width: 0, height: 0 }
  );
  const activeIndex = options.indexOf(value);

  const translateX = useSharedValue(0);

  const handleSystemChange = (index: 0 | 1) => {
    if (isLoading) return;

    onChange(options[index]);
  };

  useEffect(() => {
    if (layout.width > 0) {
      const buttonWidth = layout.width / 2;
      translateX.value = withTiming(activeIndex * buttonWidth, {
        duration: 300,
      });
    }
  }, [activeIndex, layout.width]);

  const activeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setLayout({ width, height });
  };

  return (
    <View style={styles.container} onLayout={onLayout}>
      {/* Фон активной кнопки */}
      {layout.width > 0 && (
        <Animated.View
          style={[
            styles.activeBackground,
            { width: layout.width / 2, height: layout.height },
            activeStyle,
          ]}
        />
      )}

      <Pressable style={[styles.button]} onPress={() => handleSystemChange(0)}>
        <Text style={[styles.text, value === options[0] && styles.textActive]}>
          {labels[0]}
        </Text>
      </Pressable>

      <Pressable
        style={[styles.button, { marginLeft: 10 }]}
        onPress={() => handleSystemChange(1)}
      >
        <Text style={[styles.text, value === options[1] && styles.textActive]}>
          {labels[1]}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 40,
    marginBottom: 20,
    position: "relative",
    height: 40,
  },
  button: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 25,
  },
  text: {
    fontSize: 15,
    fontWeight: "600",
    color: "#555",
  },
  textActive: {
    color: "#000",
  },
  activeBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    backgroundColor: "#d0d0d0",
    borderRadius: 25,
  },
});

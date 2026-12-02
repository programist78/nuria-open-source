import { View, StyleSheet, LayoutChangeEvent } from "react-native";
import { useState, useEffect } from "react";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  FadeIn,
  FadeOut,
} from "react-native-reanimated";
import Text from "./Text";
import Colors from "@/constants/colors";

type TooltipPosition = "top" | "bottom" | "left" | "right";

type TooltipProps = {
  text: string;
  visible: boolean;
  onDismiss?: () => void;
  position?: TooltipPosition;
  targetLayout?: { x: number; y: number; width: number; height: number };
  offset?: number;
  variant?: "default" | "error";
};

export default function Tooltip({
  text,
  visible,
  onDismiss,
  position = "top",
  targetLayout,
  offset = 8,
  variant = "default",
}: TooltipProps) {
  const [tooltipLayout, setTooltipLayout] = useState({ width: 0, height: 0 });
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 200 });
      scale.value = withTiming(1, { duration: 200 });

      // Auto-dismiss after 3 seconds if no manual dismiss
      // const timer = setTimeout(() => {
      //   if (onDismiss) {
      //     onDismiss();
      //   }
      // }, 3000);

      // return () => clearTimeout(timer);
    } else {
      opacity.value = withTiming(0, { duration: 150 });
      scale.value = withTiming(0.8, { duration: 150 });
    }
  }, [visible]);

  const onTooltipLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setTooltipLayout({ width, height });
  };

  const getTooltipStyle = () => {
    if (!visible || !targetLayout || tooltipLayout.width === 0) {
      return { position: "absolute" as const, left: -1000, top: -1000 };
    }

    const tooltipWidth = tooltipLayout.width;
    const tooltipHeight = tooltipLayout.height;
    const targetX = targetLayout.x;
    const targetY = targetLayout.y;
    const targetWidth = targetLayout.width;
    const targetHeight = targetLayout.height;

    let left = 0;
    let top = 0;

    switch (position) {
      case "top":
        left = targetX + targetWidth / 2 - tooltipWidth / 2;
        top = targetY - tooltipHeight + offset;
        break;
      case "bottom":
        left = targetX + targetWidth / 2 - tooltipWidth / 2;
        top = targetY + targetHeight + offset;
        break;
      case "left":
        left = targetX - tooltipWidth - offset;
        top = targetY + targetHeight / 2 - tooltipHeight / 2;
        break;
      case "right":
        left = targetX + targetWidth + offset;
        top = targetY + targetHeight / 2 - tooltipHeight / 2;
        break;
    }

    return {
      position: "absolute" as const,
      left,
      top,
    };
  };

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      style={[getTooltipStyle(), animatedStyle]}
      onLayout={onTooltipLayout}
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(150)}
      pointerEvents="none"
    >
      <View
        style={[
          styles.tooltipContainer,
          variant === "error" && styles.tooltipContainerError,
        ]}
      >
        <Text
          style={[
            styles.tooltipText,
            variant === "error" && styles.tooltipTextError,
          ]}
        >
          {text}
        </Text>

        {/* Arrow pointer */}
        <View
          style={[
            styles.arrow,
            position === "top" && styles.arrowTop,
            position === "bottom" && styles.arrowBottom,
            position === "left" && styles.arrowRight,
            position === "right" && styles.arrowLeft,
            variant === "error" && position === "top" && styles.arrowTopError,
          ]}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  tooltipContainer: {
    backgroundColor: Colors.text,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    maxWidth: 200,

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  tooltipText: {
    fontSize: 13,
    fontWeight: "500",
    color: Colors.white,
    textAlign: "center",
  },
  tooltipContainerError: {
    backgroundColor: Colors.error,
  },
  tooltipTextError: {
    color: Colors.white,
  },
  arrowTopError: {
    borderTopColor: Colors.error,
  },
  arrow: {
    position: "absolute",
    width: 0,
    height: 0,
    borderStyle: "solid",
    zIndex: -1000,
  },
  arrowTop: {
    bottom: -14,
    left: "50%",
    marginLeft: -6,
    borderWidth: 8,
    borderTopColor: Colors.text,
    borderRightColor: "transparent",
    borderBottomColor: "transparent",
    borderLeftColor: "transparent",
  },
  arrowBottom: {
    top: 20,
    left: "50%",
    marginLeft: -6,
    borderWidth: 10,
    borderTopColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: Colors.border,
    borderLeftColor: "transparent",
  },
  arrowLeft: {
    right: -6,
    top: "50%",
    marginTop: -6,
    borderWidth: 6,
    borderTopColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "transparent",
    borderLeftColor: Colors.border,
  },
  arrowRight: {
    left: -6,
    top: "50%",
    marginTop: -6,
    borderWidth: 6,
    borderTopColor: "transparent",
    borderRightColor: Colors.border,
    borderBottomColor: "transparent",
    borderLeftColor: "transparent",
  },
});

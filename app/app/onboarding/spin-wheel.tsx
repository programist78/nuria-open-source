import { router } from "expo-router";
import { StyleSheet, View, Pressable, Animated } from "react-native";
import Text from "@/components/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useState, useRef, useEffect } from "react";
import { ROUTES } from "@/const/routes";
import { t } from "@/const/translations";

const getSegments = () => [
  { label: "30%", angle: 0 },
  { label: "50%", angle: 60 },
  { label: "70%", angle: 120 },
  { label: "60%", angle: 180 },
  { label: "🎁", angle: 240 },
  { label: t("noLuck"), angle: 300 },
];

export default function SpinWheelScreen() {
  const insets = useSafeAreaInsets();
  const [isSpinning, setIsSpinning] = useState(false);
  const [hasSpun, setHasSpun] = useState(false);
  const spinValue = useRef(new Animated.Value(0)).current;

  const handleSpin = () => {
    if (isSpinning || hasSpun) return;

    setIsSpinning(true);
    setHasSpun(true);

    // Always land on the gift segment (240 degrees)
    // Pointer is at top-right. To bring the gift (at 240°) to the pointer,
    // we need to rotate the wheel by 240° clockwise (positive direction).
    // Add multiple rotations for effect (3 full rotations + landing position)
    const giftAngle = 240;
    // const pointerOffset = 30; // Fine-tune if needed
    const targetRotation = 1260; // 3 * 360 + 240 + offset

    Animated.timing(spinValue, {
      toValue: targetRotation,
      duration: 3000,
      useNativeDriver: true,
    }).start(() => {
      setIsSpinning(false);
      // Navigate to one-time offer after a short delay
      // setTimeout(() => {
        router.push(ROUTES.onboardingOneTimeOffer);
      // }, 500);
    });
  };

  const spin = spinValue.interpolate({
    inputRange: [0, 360],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      <View style={styles.content}>
        {/* Title */}
        <Text style={styles.title}>
          {t("spinToUnlockDiscount")}
        </Text>

        {/* Wheel Container */}
        <View style={styles.wheelContainer}>
          {/* Pointer */}
          <View style={styles.pointer} />

          {/* Wheel */}
          <Animated.View
            style={[
              styles.wheel,
              {
                transform: [{ rotate: spin }],
              },
            ]}
          >
            {/* Wheel segments - simplified representation */}
            <View style={styles.wheelInner}>
              {/* Segment labels */}
              {getSegments().map((segment, index) => (
                <View
                  key={index}
                  style={[
                    styles.segment,
                    {
                      transform: [
                        { rotate: `${segment.angle}deg` },
                      ],
                    },
                  ]}
                >
                  <View style={styles.segmentContent}>
                    <Text style={styles.segmentText}>{segment.label}</Text>
                  </View>
                </View>
              ))}
              
              {/* Center circle */}
              <View style={styles.centerCircle}>
                <View style={styles.centerInner} />
              </View>
            </View>
          </Animated.View>
        </View>

        {/* Spin Button */}
        {!hasSpun && (
          <Pressable
            onPress={handleSpin}
            style={({ pressed }) => [
              styles.spinButton,
              pressed && styles.pressed,
            ]}
            disabled={isSpinning}
          >
            <Text style={styles.spinButtonText}>
              {isSpinning ? t("spinning") : t("tapToSpin")}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const WHEEL_SIZE = 320;
const CENTER_SIZE = 60;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 60,
    textAlign: "center",
    lineHeight: 38,
  },
  wheelContainer: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 60,
    position: "relative",
  },
  pointer: {
    position: "absolute",
    top: -20,
    right: 10,
    width: 0,
    height: 0,
    backgroundColor: "transparent",
    borderStyle: "solid",
    borderLeftWidth: 20,
    borderRightWidth: 20,
    borderTopWidth: 40,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: Colors.text,
    zIndex: 10,
  },
  wheel: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    borderRadius: WHEEL_SIZE / 2,
    position: "relative",
  },
  wheelInner: {
    width: "100%",
    height: "100%",
    borderRadius: WHEEL_SIZE / 2,
    backgroundColor: Colors.text,
    position: "relative",
    overflow: "hidden",
    borderWidth: 12,
    borderColor: "#000",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  segment: {
    position: "absolute",
    width: "100%",
    height: "100%",
    top: 0,
    left: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  segmentContent: {
    position: "absolute",
    top: 30,
    width: "100%",
    alignItems: "center",
  },
  segmentText: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.white,
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  centerCircle: {
    position: "absolute",
    width: CENTER_SIZE,
    height: CENTER_SIZE,
    borderRadius: CENTER_SIZE / 2,
    backgroundColor: Colors.text,
    top: "50%",
    left: "50%",
    marginLeft: -CENTER_SIZE / 2,
    marginTop: -CENTER_SIZE / 2,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: Colors.white,
  },
  centerInner: {
    width: CENTER_SIZE - 20,
    height: CENTER_SIZE - 20,
    borderRadius: (CENTER_SIZE - 20) / 2,
    backgroundColor: Colors.white,
  },
  spinButton: {
    paddingHorizontal: 48,
    paddingVertical: 16,
    backgroundColor: Colors.text,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  pressed: {
    opacity: 0.8,
  },
  spinButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.white,
  },
});


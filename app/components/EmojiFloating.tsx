import { Animated, StyleSheet, View } from "react-native";
import Text from "./Text";
import { useEffect, useRef, useState, useLayoutEffect } from "react";
import Burger from "@/assets/images/emojis/Hamburger.svg";
import Broccoli from "@/assets/images/emojis/Broccoli.svg";
import Sports from "@/assets/images/emojis/Sports.svg";

type Props = {
  triggerShowIcons?: number;
};

export default function EmojiFloating({ triggerShowIcons = 0 }: Props) {
  const [iconsVisible, setIconsVisible] = useState(false);
  // const hasShownIconsRef = useRef(false);
  const lastTriggerRef = useRef(0);

  // Animated values for each food icon (X and Y translations)
  // Icons start at button center (translateX = 0, translateY = 0) and are hidden (opacity = 0)
  const hotDogTranslateX = useRef(new Animated.Value(0)).current;
  const hotDogTranslateY = useRef(new Animated.Value(0)).current;
  const saladTranslateX = useRef(new Animated.Value(0)).current;
  const saladTranslateY = useRef(new Animated.Value(0)).current;
  const friesTranslateX = useRef(new Animated.Value(0)).current;
  const friesTranslateY = useRef(new Animated.Value(0)).current;

  // Opacity for icons
  const hotDogOpacity = useRef(new Animated.Value(0)).current;
  const saladOpacity = useRef(new Animated.Value(0)).current;
  const friesOpacity = useRef(new Animated.Value(0)).current;

  // Use useLayoutEffect to set opacity to 0 synchronously before render
  useLayoutEffect(() => {
    if (iconsVisible) {
      // Ensure opacity starts at 0 before animation begins to prevent flashing
      hotDogOpacity.setValue(0);
      saladOpacity.setValue(0);
      friesOpacity.setValue(0);
    }
  }, [iconsVisible, hotDogOpacity, saladOpacity, friesOpacity]);

  useEffect(() => {
    if (iconsVisible) {
      // Small delay to ensure opacity is set before animation starts
      const animationTimer = setTimeout(() => {
        // Animate icons appearing - fly out from button center and spread to compact grid positions
        Animated.parallel([
          // Hot dog: top-left position (closer together - 50px spacing)
          Animated.timing(hotDogTranslateX, {
            toValue: -50,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(hotDogTranslateY, {
            toValue: -50,
            duration: 400,
            useNativeDriver: true,
          }),
          // Salad: top-right position
          Animated.timing(saladTranslateX, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(saladTranslateY, {
            toValue: -70,
            duration: 400,
            useNativeDriver: true,
          }),
          // Fries: bottom-left position
          Animated.timing(friesTranslateX, {
            toValue: -65,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(friesTranslateY, {
            toValue: 10,
            duration: 400,
            useNativeDriver: true,
          }),
          // Opacity animations
          Animated.timing(hotDogOpacity, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(saladOpacity, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(friesOpacity, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
        ]).start();
      }, 100);

      // After 5 seconds, animate icons disappearing - slide back to button center
      const hideTimer = setTimeout(() => {
        Animated.parallel([
          Animated.timing(hotDogTranslateX, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(hotDogTranslateY, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(saladTranslateX, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(saladTranslateY, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(friesTranslateX, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(friesTranslateY, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(hotDogOpacity, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(saladOpacity, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(friesOpacity, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]).start(() => {
          setIconsVisible(false);
        });
      }, 5000);

      return () => {
        clearTimeout(animationTimer);
        clearTimeout(hideTimer);
      };
    } else {
      // Reset positions when hidden - all icons start at button center
      hotDogTranslateX.setValue(0);
      hotDogTranslateY.setValue(0);
      saladTranslateX.setValue(0);
      saladTranslateY.setValue(0);
      friesTranslateX.setValue(0);
      friesTranslateY.setValue(0);
      hotDogOpacity.setValue(0);
      saladOpacity.setValue(0);
      friesOpacity.setValue(0);
    }
  }, [
    iconsVisible,
    hotDogTranslateX,
    hotDogTranslateY,
    saladTranslateX,
    saladTranslateY,
    friesTranslateX,
    friesTranslateY,
    hotDogOpacity,
    saladOpacity,
    friesOpacity,
  ]);

  const handleFabPress = () => {
    setIconsVisible(true);
  };

  // Auto-show icons only once when triggerShowIcons changes from 0 to > 0
  useEffect(() => {
    if (triggerShowIcons > 0 && lastTriggerRef.current === 0) {
      lastTriggerRef.current = triggerShowIcons;

      // setTimeout(() => {
      setIconsVisible(true);
      // }, 100);
    }
  }, [triggerShowIcons]);

  return (
    <>
      {/* Burger icon - yellow shadow */}
      <Animated.View
        style={[
          styles.foodIcon,
          styles.iconCenterPosition,
          {
            transform: [
              { translateX: hotDogTranslateX },
              { translateY: hotDogTranslateY },
            ],
            opacity: hotDogOpacity,
          },
        ]}
      >
        <View style={[styles.foodIconCircle, styles.burgerShadow]}>
          <Burger width={32} height={32} />
        </View>
      </Animated.View>

      {/* Broccoli icon - green shadow */}
      <Animated.View
        style={[
          styles.foodIcon,
          styles.iconCenterPosition,
          {
            transform: [
              { translateX: saladTranslateX },
              { translateY: saladTranslateY },
            ],
            opacity: saladOpacity,
          },
        ]}
      >
        <View style={[styles.foodIconCircle, styles.broccoliShadow]}>
          <Broccoli width={32} height={32} />
        </View>
      </Animated.View>

      {/* Sports icon - red shadow */}
      <Animated.View
        style={[
          styles.foodIcon,
          styles.iconCenterPosition,
          {
            transform: [
              { translateX: friesTranslateX },
              { translateY: friesTranslateY },
            ],
            opacity: friesOpacity,
          },
        ]}
      >
        <View style={[styles.foodIconCircle, styles.sportsShadow]}>
          <Sports width={32} height={32} />
        </View>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  foodIcon: {
    position: "absolute",
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCenterPosition: {
    right: 0,
    bottom: 0,
  },
  foodIconCircle: {
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 4,
  },
  burgerShadow: {
    shadowColor: "rgba(255, 193, 7, 0.6)", // yellow
  },
  broccoliShadow: {
    shadowColor: "rgba(76, 175, 80, 0.6)", // green
  },
  sportsShadow: {
    shadowColor: "rgba(234, 22, 22, 0.6)", // red
  },
  foodIconEmoji: {
    fontSize: 32,
  },
});

import { StyleSheet } from "react-native";
import Animated, {
  SharedValue,
  useAnimatedReaction,
  runOnJS,
} from "react-native-reanimated";
import { useState, useEffect } from "react";
import { Defs, RadialGradient, Rect, Stop, Svg } from "react-native-svg";
import colors from "@/constants/colors";

type Props = {
  radius: SharedValue<number>;
  backgroundColor: SharedValue<string>;
};

export default function CoachBackground({ radius, backgroundColor }: Props) {
  const [radiusValue, setRadiusValue] = useState(51);
  const [bgColor, setBgColor] = useState(colors.primaryBackground);

  useAnimatedReaction(
    () => radius.value,
    (current) => {
      runOnJS(setRadiusValue)(current);
    }
  );

  useAnimatedReaction(
    () => backgroundColor.value,
    (current) => {
      runOnJS(setBgColor)(current);
    }
  );

  useEffect(() => {
    setRadiusValue(radius.value);
    setBgColor(backgroundColor.value);
  }, []);

  const gradientId = `centerHole-${Math.round(radiusValue * 100)}`;

  return (
    <>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient
            id={gradientId}
            cx="50%"
            cy="50%"
            r={`${radiusValue}%`}
          >
            <Stop offset="0%" stopColor={colors.white} stopOpacity="1" />

            <Stop offset="55%" stopColor={colors.white} stopOpacity="1" />

            <Stop offset="70%" stopColor={colors.white} stopOpacity="1" />
            <Stop offset="85%" stopColor={colors.white} stopOpacity="1" />
            <Stop offset="90%" stopColor={colors.white} stopOpacity="0.9" />
            <Stop offset="100%" stopColor={colors.white} stopOpacity="0.1" />
          </RadialGradient>
        </Defs>

        <Rect width="100%" height="100%" fill={bgColor} />

        <Rect
          x="-50%"
          width="200%"
          height="100%"
          fill={`url(#${gradientId})`}
        />
      </Svg>
    </>
  );
}

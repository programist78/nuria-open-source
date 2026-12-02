import { View, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";
import Text from "./Text";
import Colors from "@/constants/colors";

interface CircularProgressProps {
  value: number;
  maxValue: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  unit?: string;
}

export default function CircularProgress({
  value,
  maxValue,
  size = 200,
  strokeWidth = 16,
  color = Colors.primary,
  label = "Calories",
  unit = "",
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(value / maxValue, 1);
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        {/* Background circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={Colors.lightGray}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.maxValue}>/ {maxValue}{unit}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    position: "absolute",
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    color: Colors.darkGray,
    marginBottom: 4,
  },
  value: {
    fontSize: 36,
    fontWeight: "700",
    color: Colors.text,
  },
  maxValue: {
    fontSize: 16,
    color: Colors.darkGray,
  },
});


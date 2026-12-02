import { StyleSheet, View } from "react-native";
import { Macro } from "./NutritionSlider";
import { Circle, Svg } from "react-native-svg";
import Icon from "@/components/Icon";
import Colors from "@/constants/colors";
import Text from "../Text";
import { IconType } from "@/constants/icons";

function MacroItem({ macro, progress }: { macro: Macro; progress: number }) {
  const size = 60;
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress / 100);

  return (
    <View style={styles.macroItem}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={Colors.lightGray}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={macro.color}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <View style={styles.iconCenter}>
          <Icon name={macro.svg as IconType} size={24} color={macro.color} />
        </View>
      </View>
      <Text style={styles.macroValue}>
        {macro.value}
        {macro.unit}
      </Text>
      <Text style={styles.macroName}>
        {macro.name} {macro.status}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  macroItem: {
    flex: 1,
    alignItems: "center",
    gap: 8,
  },
  iconCenter: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  macroValue: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
  },
  macroName: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
  },
});

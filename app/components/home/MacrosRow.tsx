import { View, StyleSheet } from "react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import Icon from "@/components/Icon";
import Svg, { Circle } from "react-native-svg";
import type { IconType } from "@/constants/icons";
import { shadowBoxStyle } from "@/utils/shadowStyle";

interface Macro {
  name: string;
  value: number;
  goal: number;
  unit: string;
  svg: string;
  color: string;
  status: string;
}

interface MacrosRowProps {
  macros: Macro[];
}

export default function MacrosRow({ macros }: MacrosRowProps) {
  return (
    <View style={styles.macrosRow}>
      {macros.map((macro) => {
        const consumed = macro.goal - macro.value;
        const rawProgress =
          macro.goal > 0 ? (consumed / macro.goal) * 100 : 0;
        const progress = Number.isFinite(rawProgress)
          ? Math.min(100, Math.max(0, rawProgress))
          : 0;
        return <MacroItem key={macro.name} macro={macro} progress={progress} />;
      })}
    </View>
  );
}

function MacroItem({ macro, progress }: { macro: Macro; progress: number }) {
  const size = 50;
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress / 100);
  const surfaceColor = `${macro.color}12`;

  return (
    <View
      style={[
        styles.macroItem,
        shadowBoxStyle(0, 6, 18, 0.08, "20, 180, 127"),
      ]}
    >
      <View style={[styles.cardGlow, { backgroundColor: `${macro.color}12` }]} />
      <View style={[styles.iconWrap, { backgroundColor: surfaceColor }]}>
        <View style={[styles.iconHalo, { backgroundColor: `${macro.color}10` }]} />
        <Svg width={size} height={size}>
        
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
  macrosRow: {
    flexDirection: "row",
    paddingHorizontal: 24,
    marginBottom: 12,
    gap: 12,
    shadowColor: "rgba(20, 180, 127, 1)",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.125,
    shadowRadius: 8,
  },
  macroItem: {
    overflow: "hidden",
    position: "relative",
    flex: 1,
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.white,
    borderRadius: 28,
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.04)",
  },
  cardGlow: {
    position: "absolute",
    top: -26,
    right: -16,
    width: 86,
    height: 86,
    borderRadius: 43,
  },
  iconWrap: {
    overflow: "hidden",
    position: "relative",
    width: 50,
    height: 50,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  iconHalo: {
    position: "absolute",
    width: 58,
    height: 58,
    borderRadius: 29,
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
    lineHeight: 20,
  },
  macroName: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 4,
  },
});

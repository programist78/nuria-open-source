import { View, StyleSheet, Pressable } from "react-native";
import Text from "@/components/Text";
import Icon from "@/components/Icon";
import type { IconType } from "@/constants/icons";
import Colors from "@/constants/colors";

interface MacroCardProps {
  iconName?: IconType;
  iconEmoji?: string;
  label: string;
  value: string;
  unit: string;
  iconColor?: string;
  onPress: () => void;
}

export default function MacroCard({
  iconName,
  iconEmoji,
  label,
  value,
  unit,
  iconColor,
  onPress,
}: MacroCardProps) {
  const surfaceColor = `${iconColor || Colors.primaryBackground}12`;

  return (
    <Pressable
      style={[
        styles.macroCard,
        // shadowBoxStyle(0, 8, 22, 0.09, "20, 180, 127"),
      ]}
      onPress={onPress}
    >
      <View style={[styles.cardGlow, { backgroundColor: surfaceColor }]} />
      <View style={[styles.macroIconContainer, { backgroundColor: surfaceColor }]}>
        {iconName ? (
          <Icon name={iconName} size={20} color={iconColor} />
        ) : (
          <Text style={styles.iconPlaceholder}>{iconEmoji}</Text>
        )}
      </View>
      <View style={styles.macroValueRow}>
        <Text style={styles.macroValue}>{value}</Text>
        <Text style={styles.macroUnit}>{unit}</Text>
      </View>
      <Text style={styles.macroLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  macroCard: {
    overflow: "hidden",
    position: "relative",
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 28,
    paddingVertical: 16,
    paddingHorizontal: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.04)",
    shadowColor: "rgb(20, 180, 127)",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
  },
  cardGlow: {
    position: "absolute",
    top: -24,
    right: -16,
    width: 82,
    height: 82,
    borderRadius: 41,
  },
  macroIconContainer: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  iconPlaceholder: {
    fontSize: 20,
  },
  macroLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 18,
  },
  macroValue: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  macroValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
    marginBottom: 6,
  },
  macroUnit: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});

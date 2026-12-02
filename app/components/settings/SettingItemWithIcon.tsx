import { Pressable, View, StyleSheet } from "react-native";
import { ChevronRight } from "lucide-react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";

interface SettingItemWithIconProps {
  icon: any;
  label: string;
  value?: string;
  onPress: () => void;
  isLast?: boolean;
  iconColor?: string;
}

export default function SettingItemWithIcon({
  icon: IconComponent,
  iconColor,
  label,
  value,
  onPress,
  isLast,
}: SettingItemWithIconProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.settingItem,
        pressed && styles.settingItemPressed,
        isLast && styles.settingItemLast,
      ]}
      onPress={onPress}
    >
      <View style={styles.settingIconContainerWithBg}>
        <IconComponent size={20} color={iconColor ?? Colors.text} />
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingLabel}>{label}</Text>
        {value && <Text style={styles.settingValue}>{value}</Text>}
      </View>
      <ChevronRight size={20} color={Colors.darkGray} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  settingItemPressed: {
    backgroundColor: Colors.lightGray + "40",
  },
  settingItemLast: {
    borderBottomWidth: 0,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  settingIconContainerWithBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 2,
  },
  settingValue: {
    fontSize: 14,
    color: Colors.darkGray,
  },
});


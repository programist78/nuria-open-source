import { Pressable, View, StyleSheet } from "react-native";
import { ChevronRight } from "lucide-react-native";
import Text from "@/components/Text";
import Icon from "@/components/Icon";
import Colors from "@/constants/colors";

interface SettingItemProps {
  icon?: string;
  label: string;
  iconColor?: string;
  value?: string;
  onPress?: () => void;
  isLast?: boolean;
}

export default function SettingItem({
  icon,
  iconColor,
  label,
  value,
  onPress,
  isLast,
}: SettingItemProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.settingItem,
        pressed && styles.settingItemPressed,
        isLast && styles.settingItemLast,
      ]}
      onPress={onPress}
    >
      {icon && (
        <View style={styles.settingIconContainer}>
          <Icon name={icon as any} size={20} color={iconColor ?? Colors.text} />
        </View>
      )}
      <View style={styles.settingContent}>
        <Text style={styles.settingLabel}>{label}</Text>
        {value && <Text style={styles.settingValue}>{value}</Text>}
      </View>
      {onPress && <ChevronRight size={20} color={Colors.darkGray} />}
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
  settingIconContainer: {
    width: 40,
    height: 40,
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


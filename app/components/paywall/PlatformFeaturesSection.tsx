import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import Text from "../Text";
import { t } from "@/const/translations";
import { PAYWALL_THEME } from "@/constants/paywallTheme";

const FEATURES = [
  {
    key: "smartCalorie",
    icon: "nutrition" as const,
    titleKey: "featureSmartCalorieTitle" as const,
    descriptionKey: "featureSmartCalorieDesc" as const,
  },
  {
    key: "logFood",
    icon: "camera" as const,
    titleKey: "featureLogFoodTitle" as const,
    descriptionKey: "featureLogFoodDesc" as const,
  },
  {
    key: "foodHelper",
    icon: "sparkles" as const,
    titleKey: "featureFoodHelperTitle" as const,
    descriptionKey: "featureFoodHelperDesc" as const,
  },
  {
    key: "progress",
    icon: "trending-up" as const,
    titleKey: "featureProgressTitle" as const,
    descriptionKey: "featureProgressDesc" as const,
  },
] as const;

export default function PlatformFeaturesSection() {
  return (
    <View style={styles.container}>
      {FEATURES.map((item) => (
        <View key={item.key} style={styles.item}>
          <View style={styles.iconWrapper}>
            <View style={styles.iconCircle}>
              <Ionicons
                name={item.icon}
                size={22}
                color={PAYWALL_THEME.iconTint}
              />
            </View>
          </View>
          <View style={styles.content}>
            <Text style={styles.title}>{t(item.titleKey)}</Text>
            <Text style={styles.description}>{t(item.descriptionKey)}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
  },
  item: {
    flexDirection: "row",
    marginBottom: 20,
    alignItems: "flex-start",
  },
  iconWrapper: {
    width: 44,
    marginRight: 14,
    alignItems: "center",
    justifyContent: "flex-start",
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: PAYWALL_THEME.iconSoft,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: PAYWALL_THEME.iconBorder,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: PAYWALL_THEME.text,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: PAYWALL_THEME.textMuted,
    lineHeight: 20,
  },
});

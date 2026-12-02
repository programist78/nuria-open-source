import {
  Pressable,
  StyleSheet,
  View,
  Image,
  ImageSourcePropType,
  Animated,
} from "react-native";
import Text from "@/components/Text";
import { Check } from "lucide-react-native";
import { ReactNode, useEffect, useRef } from "react";
import Colors from "@/constants/colors";
import Icon from "./Icon";
import { IconType } from "@/constants/icons";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

interface OptionCardProps {
  title: string;
  subtitle?: string;
  icon?: IconType;
  iconColor?: string;
  customIcon?: ReactNode;
  iconUrl?: ImageSourcePropType;
  selected?: boolean;
  onPress: () => void;
  index?: number;
}

export default function OptionCard({
  title,
  subtitle,
  icon,
  iconColor = Colors.primary,
  customIcon,
  iconUrl,
  selected = false,
  onPress,
  index = 0,
}: OptionCardProps) {
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    const delay = index * 200;

    setTimeout(() => {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(translateYAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }, delay);
  }, []);

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }, { translateY: translateYAnim }],
        opacity: opacityAnim,
      }}
    >
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          selected && styles.selected,
          pressed && styles.pressed,
        ]}
      >
        {customIcon ? (
          customIcon
        ) : iconUrl ? (
          <View
            style={[
              styles.iconContainer,
              selected
                ? styles.iconContainerSelected
                : styles.iconContainerUnselected,
            ]}
          >
            <Image source={iconUrl} style={styles.iconImage} />
          </View>
        ) : icon ? (
          <View
            style={[
              styles.iconContainer,
              selected
                ? styles.iconContainerSelected
                : styles.iconContainerUnselected,
            ]}
          >
            <Icon name={icon} size={24} color={iconColor} strokeWidth={2} />
          </View>
        ) : null}
        <View style={styles.textContainer}>
          <Text style={[styles.title, selected && styles.selectedTitle]}>
            {title}
          </Text>
          {subtitle && (
            <Text
              style={[styles.subtitle, selected && styles.selectedSubtitle]}
            >
              {subtitle}
            </Text>
          )}
        </View>
        {selected && (
          <View style={styles.selectedBadge}>
            <Check
              size={16}
              color={ONBOARDING_THEME.accentStrong}
              strokeWidth={2.8}
            />
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 22,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
    shadowColor: "#D69099",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 3,
  },
  selected: {
    borderWidth: 2,
    borderColor: ONBOARDING_THEME.accentStrong,
    backgroundColor: "#FFF1F3",
    shadowColor: ONBOARDING_THEME.shadow,
    shadowOpacity: 0.16,
  },
  pressed: {
    opacity: 0.92,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  iconContainerUnselected: {
    backgroundColor: ONBOARDING_THEME.backgroundAccent,
  },
  iconContainerSelected: {
    backgroundColor: "#FFE2E7",
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    color: ONBOARDING_THEME.text,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 14,
    color: ONBOARDING_THEME.textMuted,
  },
  selectedTitle: {
    color: ONBOARDING_THEME.text,
  },
  selectedSubtitle: {
    color: ONBOARDING_THEME.textMuted,
  },
  selectedBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#FFE7EB",
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },

  iconImage: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
});

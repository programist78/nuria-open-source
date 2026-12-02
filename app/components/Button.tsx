import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import Text from '@/components/Text';
import Colors from '@/constants/colors';
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

export default function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = true,
}: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && styles.primaryButton,
        variant === 'secondary' && styles.secondaryButton,
        variant === 'ghost' && styles.ghostButton,
        fullWidth ? styles.fullWidth : styles.flexButton,
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "primary" ? ONBOARDING_THEME.darkButtonText : ONBOARDING_THEME.accentStrong}
        />
      ) : (
        <Text
          style={[
            styles.buttonText,
            variant === 'primary' && styles.primaryText,
            variant === 'secondary' && styles.secondaryText,
            variant === 'ghost' && styles.ghostText,
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  fullWidth: {
    width: '100%',
  },
  flexButton: {
    flex: 1,
  },
  primaryButton: {
    backgroundColor: ONBOARDING_THEME.accent,
  },
  secondaryButton: {
    backgroundColor: ONBOARDING_THEME.surface,
    borderWidth: 2,
    borderColor: ONBOARDING_THEME.accentSoft,
  },
  ghostButton: {
    backgroundColor: 'transparent',
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  primaryText: {
    color: ONBOARDING_THEME.darkButtonText,
  },
  secondaryText: {
    color: ONBOARDING_THEME.text,
  },
  ghostText: {
    color: Colors.text,
  },
});

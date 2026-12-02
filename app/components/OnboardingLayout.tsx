import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Text from "@/components/Text";
import { SafeAreaView } from "react-native-safe-area-context";
import ProgressBar from "@/components/ProgressBar";
import Colors from "@/constants/colors";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";

interface OnboardingLayoutProps {
  title?: string;
  subtitle?: string;
  // progress: number;
  showBack?: boolean;
  showProgress?: boolean;
  children: ReactNode;
  footer?: ReactNode;
  scrollEnabled?: boolean;
}

export default function OnboardingLayout({
  title,
  subtitle,
  // progress,
  showBack = true,
  showProgress = true,
  children,
  footer,
  scrollEnabled = true,
}: OnboardingLayoutProps) {
  const progress = useOnboardingStore((state) => state.progress);
  const previousStep = useOnboardingStore((state) => state.previousStep);
  const totalSteps = useOnboardingStore((state) => state.totalSteps);

  // console.log('steps', {
  //   progress: progress.toFixed(2),
  //   totalSteps
  // })

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        {(showBack || showProgress) && (
          <View style={styles.header}>
            {showBack && (
              <Pressable
                onPress={() => {
                  previousStep();
                  router.back();
                }}
                style={styles.backButton}
              >
                <ArrowLeft size={24} color={Colors.text} strokeWidth={2} />
              </Pressable>
            )}
            {showProgress && (
              <View style={styles.progressContainer}>
                <ProgressBar progress={progress} height={6} />
              </View>
            )}
          </View>
        )}

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          scrollEnabled={scrollEnabled}
        >
          {title && (
            <View style={styles.titleContainer}>
              <Text style={styles.title}>{title}</Text>
              {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>
          )}

          {children}
        </ScrollView>
      </SafeAreaView>

      {footer && (
        <SafeAreaView style={styles.footer} edges={["bottom"]}>
          {footer}
        </SafeAreaView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ONBOARDING_THEME.background,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  progressContainer: {
    flex: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: ONBOARDING_THEME.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
    shadowColor: "#D69099",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 3,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 160,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: "rgba(255,247,242,0.96)",
    borderTopWidth: 1,
    borderTopColor: ONBOARDING_THEME.border,
  },
  titleContainer: {
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
    marginBottom: 8,
    lineHeight: 40,
  },
  subtitle: {
    fontSize: 16,
    color: ONBOARDING_THEME.textMuted,
    lineHeight: 24,
  },
});

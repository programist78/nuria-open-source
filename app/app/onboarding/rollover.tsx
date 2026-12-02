import { router } from 'expo-router';
import { Image, StyleSheet, View } from 'react-native';
import Text from '@/components/Text';
import OnboardingLayout from '@/components/OnboardingLayout';
import Button from '@/components/Button';
import { useOnboardingStore } from '@/store/useOnboardingStore';
import { ROUTES } from '@/const/routes';
import { t } from '@/const/translations';
import { ONBOARDING_THEME } from '@/constants/onboardingTheme';

export default function RolloverScreen() {
  const progress = useOnboardingStore((state) => state.progress);
  const nextStep = useOnboardingStore((state) => state.nextStep);

  const handleYes = () => {
    nextStep()
    router.push(ROUTES.onboardingAllDone);
  };

  const handleNo = () => {
    nextStep()
    router.push(ROUTES.onboardingAllDone);
  };

  return (
    <OnboardingLayout
      // progress={progress}
      footer={
        <View style={styles.buttonContainer}>
          <Button title={t("no")} variant="secondary" onPress={handleNo} fullWidth={false} />
          <Button title={t("yes")} onPress={handleYes} fullWidth={false} />
        </View>
      }
    >
      <View style={styles.content}>
        <Text style={styles.title}>{t("rolloverExtraCalories")}</Text>
        <View style={styles.imageContainer}>
          <Image
            source={require('@/assets/images/rollover-img.png')}
            style={styles.rolloverImage}
            resizeMode="contain"
          />
        </View>
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: ONBOARDING_THEME.text,
    lineHeight: 40,
    marginBottom: 16,
    textAlign: 'center',
  },
  imageContainer: {
    height: 400,
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
    overflow: 'hidden',
  },
  rolloverImage: {
    width: '100%',
    height: '100%',
  },
  badge: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 32,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: ONBOARDING_THEME.textMuted,
  },
  badgeHighlight: {
    color: '#5B9AFF',
    fontWeight: '700',
  },
  cardsContainer: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 20,
  },
  dayCard: {
    flex: 1,
    backgroundColor: '#FFEBF0',
    borderRadius: 24,
    padding: 20,
  },
  todayCard: {
    backgroundColor: '#E8F4FF',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  fireIcon: {
    fontSize: 20,
    marginRight: 6,
  },
  dayLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: ONBOARDING_THEME.text,
  },
  caloriesBig: {
    fontSize: 36,
    fontWeight: '700',
    color: ONBOARDING_THEME.text,
  },
  caloriesSmall: {
    fontSize: 24,
    fontWeight: '600',
    color: ONBOARDING_THEME.textMuted,
  },
  rolloverBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: ONBOARDING_THEME.surface,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 8,
    marginBottom: 12,
    alignSelf: 'flex-start',
  },
  rolloverIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  rolloverValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#5B9AFF',
  },
  progressCircle: {
    marginTop: 16,
  },
  leftLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: ONBOARDING_THEME.text,
    marginBottom: 4,
  },
  leftValue: {
    fontSize: 16,
    fontWeight: '700',
    color: ONBOARDING_THEME.text,
    marginBottom: 8,
  },
  rolloverText: {
    color: '#5B9AFF',
  },
  circleIndicator: {
    height: 8,
    backgroundColor: '#FFFFFF80',
    borderRadius: 4,
    position: 'relative' as const,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
  },
  circleFilled: {
    position: 'absolute' as const,
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: ONBOARDING_THEME.accentStrong,
    borderRadius: 4,
  },
  fireIconSmall: {
    position: 'absolute' as const,
    right: 4,
    fontSize: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
});

import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Text from '@/components/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '@/components/Button';
import Colors from '@/constants/colors';
import { t } from '@/const/translations';

export default function AppleHealthScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.content}>
        <Text style={styles.emoji}>❤️</Text>
        <Text style={styles.title}>{t("connectToAppleHealth")}</Text>
        <Text style={styles.subtitle}>
          {t("syncDailyActivity")}
        </Text>
      </View>

      <View style={styles.footer}>
        <Button
          title={t("continue")}
          onPress={() => router.push('/onboarding/trust' as any)}
        />
        <Button
          title={t("notNow")}
          variant="ghost"
          onPress={() => router.push('/onboarding/trust' as any)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 80,
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 18,
    color: Colors.darkGray,
    textAlign: 'center',
    lineHeight: 26,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    gap: 12,
  },
});

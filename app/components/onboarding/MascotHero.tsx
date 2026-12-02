import { LinearGradient } from "expo-linear-gradient";
import {
  BadgeCheck,
  HeartHandshake,
  MoonStar,
  NotebookPen,
  PlayCircle,
  Sparkles,
  Trophy,
} from "lucide-react-native";
import { Image, ImageSourcePropType, StyleSheet, View } from "react-native";
import Text from "@/components/Text";
import { ONBOARDING_THEME } from "@/constants/onboardingTheme";
import { t } from "@/const/translations";

type MascotHeroVariant =
  | "welcome"
  | "encourage"
  | "maintain"
  | "support"
  | "celebrate"
  | "generate"
  | "plan"
  | "commitment";

interface MascotHeroProps {
  variant: MascotHeroVariant;
  label?: string;
  helperText?: string;
  compact?: boolean;
  artworkSource?: ImageSourcePropType;
}

const VARIANT_COPY: Record<
  MascotHeroVariant,
  {
    chipKey: string;
    icon: typeof PlayCircle;
    placeholderKey: string;
    helperKey: string;
  }
> = {
  welcome: {
    chipKey: "mealionAppPreview",
    icon: PlayCircle,
    placeholderKey: "appVideoPlaceholder",
    helperKey: "replaceWithScreenRecordingLater",
  },
  encourage: {
    chipKey: "goalLockedIn",
    icon: Trophy,
    placeholderKey: "celebrationArtworkPlaceholder",
    helperKey: "replaceWithFinalAssetLater",
  },
  maintain: {
    chipKey: "steadySupport",
    icon: NotebookPen,
    placeholderKey: "coachArtworkPlaceholder",
    helperKey: "replaceWithFinalAssetLater",
  },
  support: {
    chipKey: "gentleProgress",
    icon: MoonStar,
    placeholderKey: "supportArtworkPlaceholder",
    helperKey: "replaceWithFinalAssetLater",
  },
  celebrate: {
    chipKey: "youAreReady",
    icon: BadgeCheck,
    placeholderKey: "celebrationArtworkPlaceholder",
    helperKey: "replaceWithFinalAssetLater",
  },
  generate: {
    chipKey: "buildingYourPlan",
    icon: Sparkles,
    placeholderKey: "generationArtworkPlaceholder",
    helperKey: "replaceWithFinalAssetLater",
  },
  plan: {
    chipKey: "madeForYou",
    icon: HeartHandshake,
    placeholderKey: "planRevealPlaceholder",
    helperKey: "replaceWithFinalAssetLater",
  },
  commitment: {
    chipKey: "stepByStepTogether",
    icon: HeartHandshake,
    placeholderKey: "commitmentArtworkPlaceholder",
    helperKey: "replaceWithFinalAssetLater",
  },
};

export default function MascotHero({
  variant,
  label,
  helperText,
  compact = false,
  artworkSource,
}: MascotHeroProps) {
  const copy = VARIANT_COPY[variant];
  const Icon = copy.icon;

  if (artworkSource) {
    return (
      <View style={styles.wrapper}>
        <View style={[styles.artworkOnly, compact && styles.artworkOnlyCompact]}>
          <View style={styles.chip}>
            <Icon
              size={16}
              color={ONBOARDING_THEME.accentStrong}
              strokeWidth={2.4}
            />
            <Text style={styles.chipText}>{t(copy.chipKey)}</Text>
          </View>

          <Image
            source={artworkSource}
            style={[styles.artworkStandalone, compact && styles.artworkStandaloneCompact]}
            resizeMode="contain"
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={[ONBOARDING_THEME.backgroundAccent, ONBOARDING_THEME.background]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, compact && styles.cardCompact]}
      >
        <View style={styles.starLarge} />
        <View style={styles.starSmall} />
        <View style={styles.starTiny} />

        <View style={styles.chip}>
          <Icon size={16} color={ONBOARDING_THEME.accentStrong} strokeWidth={2.4} />
          <Text style={styles.chipText}>{t(copy.chipKey)}</Text>
        </View>

        <View
          style={[styles.placeholderCard, compact && styles.placeholderCardCompact]}
        >
          <Icon size={18} color={ONBOARDING_THEME.accentStrong} strokeWidth={2.3} />
          <Text style={styles.placeholderLabel}>
            {label || t(copy.placeholderKey)}
          </Text>
          <Text style={styles.placeholderHelper}>
            {helperText || t(copy.helperKey)}
          </Text>
        </View>

        <View style={styles.glow} />
        <View style={[styles.mascotWrap, compact && styles.mascotWrapCompact]}>
          <Image
            source={require("@/assets/images/home-icon.png")}
            style={[styles.mascot, compact && styles.mascotCompact]}
            resizeMode="contain"
          />
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    alignItems: "center",
  },
  card: {
    width: "100%",
    minHeight: 360,
    borderRadius: 34,
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 28,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
  },
  cardCompact: {
    minHeight: 300,
    paddingTop: 18,
    paddingBottom: 18,
  },
  chip: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: ONBOARDING_THEME.glow,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
    zIndex: 2,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
  },
  artworkOnly: {
    width: "100%",
    alignItems: "center",
    gap: 14,
    alignSelf: "stretch",
  },
  artworkOnlyCompact: {
    gap: 10,
  },
  placeholderCard: {
    marginTop: 26,
    alignSelf: "center",
    width: "92%",
    minHeight: 118,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.84)",
    borderWidth: 1,
    borderColor: ONBOARDING_THEME.border,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    zIndex: 2,
  },
  placeholderCardCompact: {
    marginTop: 18,
    minHeight: 96,
  },
  placeholderLabel: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: "700",
    color: ONBOARDING_THEME.text,
    textAlign: "center",
  },
  placeholderHelper: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: "500",
    color: ONBOARDING_THEME.textMuted,
    textAlign: "center",
  },
  artworkWrap: {
    marginTop: 18,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  artworkWrapCompact: {
    marginTop: 12,
  },
  artwork: {
    width: "100%",
    height: 308,
    borderRadius: 28,
  },
  artworkCompact: {
    height: 250,
  },
  artworkStandalone: {
    width: 260,
    height: 382,
  },
  artworkStandaloneCompact: {
    width: 214,
    height: 314,
  },
  glow: {
    position: "absolute",
    bottom: 36,
    alignSelf: "center",
    width: 240,
    height: 240,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.78)",
  },
  mascotWrap: {
    marginTop: 24,
    alignItems: "center",
    zIndex: 2,
  },
  mascotWrapCompact: {
    marginTop: 14,
  },
  mascot: {
    width: 188,
    height: 188,
  },
  mascotCompact: {
    width: 150,
    height: 150,
  },
  starLarge: {
    position: "absolute",
    top: 42,
    left: -10,
    width: 220,
    height: 220,
    borderRadius: 42,
    backgroundColor: "rgba(255, 202, 214, 0.20)",
    transform: [{ rotate: "14deg" }],
  },
  starSmall: {
    position: "absolute",
    top: 88,
    right: -26,
    width: 180,
    height: 180,
    borderRadius: 38,
    backgroundColor: "rgba(255, 241, 236, 0.88)",
    transform: [{ rotate: "-18deg" }],
  },
  starTiny: {
    position: "absolute",
    bottom: 110,
    right: 34,
    width: 18,
    height: 18,
    borderRadius: 999,
    backgroundColor: ONBOARDING_THEME.butter,
  },
});

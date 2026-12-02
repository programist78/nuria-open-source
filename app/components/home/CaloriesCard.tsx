import { View, StyleSheet } from "react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import Icon from "@/components/Icon";
import Svg, { Circle } from "react-native-svg";
import { t } from "@/const/translations";
import { LinearGradient } from "expo-linear-gradient";

const PROGRESS_RING_SIZE = 108;

interface CaloriesCardProps {
  caloriesLeft: number;
  caloriesGoal: number;
  progress: number;
}

export default function CaloriesCard({
  caloriesLeft,
  caloriesGoal,
  progress,
}: CaloriesCardProps) {
  const size = PROGRESS_RING_SIZE;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const normalizedProgress = Number.isFinite(progress)
    ? Math.min(100, Math.max(0, progress))
    : 0;
  const strokeDashoffset = circumference * (1 - normalizedProgress / 100);

  return (
    <View style={styles.caloriesCardShadow}>
      <LinearGradient
        colors={["#FEFFFE", "#ECF8F2", "#7EDDB0"]}
        locations={[0, 0.62, 1]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.caloriesCard}
      >
        {/* <View style={styles.cardGlow} /> */}

        <View style={styles.caloriesLeft}>
          <Text style={styles.caloriesNumber}>{caloriesLeft}</Text>
          <Text style={styles.caloriesLabel}>{t("caloriesLeft")}</Text>

          {/* <View style={styles.goalChip}>
            <Text style={styles.goalChipLabel}>{t("caloriesGoal")}</Text>
            <Text style={styles.goalChipValue}>{Math.round(caloriesGoal)}</Text>
          </View> */}
        </View>

        <View style={styles.caloriesProgress}>
          <View style={styles.progressRingWrap}>
            <View style={styles.progressRingInner} />

            <Svg width={size} height={size}>
              <Circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke="rgba(20, 180, 127, 0.14)"
                strokeWidth={strokeWidth}
                fill="none"
              />
              <Circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={Colors.primaryBackground}
                strokeWidth={strokeWidth}
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            </Svg>

            <View style={styles.progressCenter}>
              <Text style={styles.progressValue}>
                {Math.round(normalizedProgress)}%
              </Text>
              <Text style={styles.progressLabel}>{t("goalProgress")}</Text>
            </View>

          <View style={styles.progressIconBadge}>
            <Icon
              name="calories"
              size={18}
              color={Colors.primaryBackground}
            />
          </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  caloriesCardShadow: {
    marginHorizontal: 24,
    marginBottom: 12,
    borderRadius: 28,
    shadowColor: "rgb(20, 180, 127)",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.125,
    shadowRadius: 8,
    
  },
  caloriesCard: {
    overflow: "hidden",
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.04)",
  },
  cardGlow: {
    position: "absolute",
    top: -42,
    right: -18,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(20, 180, 127, 0.14)",
  },
  caloriesLeft: {
    flex: 1,
  },
  progressBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255, 255, 255, 0.72)",
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginBottom: 16,
  },
  progressBadgeLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  progressBadgeValue: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.text,
  },
  caloriesNumber: {
    fontSize: 42,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  caloriesLabel: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  goalChip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
    paddingVertical: 9,
    paddingHorizontal: 14,
    backgroundColor: "rgba(20, 180, 127, 0.12)",
    borderRadius: 16,
  },
  goalChipLabel: {
    fontSize: 13,
    color: "#68867B",
    fontWeight: "600",
  },
  goalChipValue: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: "700",
  },
  caloriesProgress: {
    marginLeft: 20,
  },
  progressRingWrap: {
    width: PROGRESS_RING_SIZE,
    height: PROGRESS_RING_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  progressRingInner: {
    position: "absolute",
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
  },
  progressCenter: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  progressValue: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 2,
  },
  progressLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#6A7F76",
    textAlign: "center",
    maxWidth: 60,
  },
  progressIconBadge: {
    position: "absolute",
    right: 2,
    bottom: 2,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: "rgba(20, 180, 127, 0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
});

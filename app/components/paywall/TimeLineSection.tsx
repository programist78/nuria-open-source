import Colors from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import Text from "../Text";
import { PlanType } from "@/app/onboarding/paywall";
import { t } from "@/const/translations";

export default function TimeLineSection({
  selectedPlan,
}: {
  selectedPlan: PlanType;
}) {
  const getSubscriptionStartDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 3);

    const months = [
      t("jan"),
      t("feb"),
      t("mar"),
      t("apr"),
      t("may"),
      t("jun"),
      t("jul"),
      t("aug"),
      t("sep"),
      t("oct"),
      t("nov"),
      t("dec"),
    ];

    return `${months[date.getMonth()]} ${date.getDate()}`;
  };

  return (
    <View style={styles.timelineContainer}>
      <View style={styles.timelineWrapper}>
        {/* Vertical line - full gray line */}
        <View style={styles.timelineLineContainer}>
          <View style={styles.timelineLineGray} />
        </View>
        {/* Green line overlay (first half) */}
        <View style={styles.timelineLineGreenContainer}>
          <View style={styles.timelineLineGreen} />
        </View>

        {/* Day 1 */}
        <View style={styles.timelineItem}>
          <View style={styles.timelineIconContainer}>
            <View style={styles.timelineIconCircleGreen}>
              <Ionicons name="lock-open" size={20} color={Colors.white} />
            </View>
          </View>
          <View style={styles.timelineContent}>
            <Text style={styles.timelineTitle}>{t("today")}</Text>
            <Text style={styles.timelineSubtitle}>{t("unlockInsights")}</Text>
          </View>
        </View>

        {/* Day 2 */}
        <View style={styles.timelineItem}>
          <View style={styles.timelineIconContainer}>
            <View style={styles.timelineIconCircleGray}>
              <Ionicons name="notifications" size={20} color={Colors.text} />
            </View>
          </View>
          <View style={styles.timelineContent}>
            <Text style={styles.timelineTitle}>{t("day2")}</Text>
            <Text style={styles.timelineSubtitle}>{t("reminder")}</Text>
          </View>
        </View>

        {/* Day 3 */}
        <View style={styles.timelineItem}>
          <View style={styles.timelineIconContainer}>
            <View style={styles.timelineIconCircleGray}>
              <Ionicons name="star" size={20} color={Colors.text} />
            </View>
          </View>
          <View style={styles.timelineContent}>
            <View style={styles.timelineTitleRow}>
              <Text style={styles.timelineTitle}>
                {t("day3")}{" "}
                {selectedPlan === "yearly" ? t("yearly") : t("monthly")}
              </Text>
              {/* <View style={styles.trialBadge}>
                <Text style={styles.trialBadgeText}>{t("withTrial")}</Text>
              </View> */}
            </View>
            <Text style={styles.timelineSubtitle}>
              {t("subcStarts")} {getSubscriptionStartDate()}.{" "}
              {t("noCommitment")}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  timelineContainer: {
    paddingHorizontal: 20,
    // marginBottom: 28,
  },
  timelineWrapper: {
    position: "relative",
  },
  timelineLineContainer: {
    position: "absolute",
    left: 17,
    top: 42,
    bottom: 15,
    width: 10,
  },
  timelineLineGray: {
    flex: 1,
    backgroundColor: Colors.lightGray,
    width: 6,
  },
  timelineLineGreenContainer: {
    position: "absolute",
    left: 17,
    top: 40, // Start from center of first icon (20 + 20)
    width: 6,
    height: 30, // Half way between first and second icon (approximately half of item height + margin)
  },
  timelineLineGreen: {
    flex: 1,
    backgroundColor: "#32C759BF",
    width: 6,
  },
  timelineItem: {
    flexDirection: "row",
    marginBottom: 18,
    position: "relative",
    zIndex: 1,
  },
  timelineIconContainer: {
    width: 40,
    marginRight: 16,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 2,
  },
  timelineIconCircleGreen: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#32C759BF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(16, 185, 129, 0.2)",
    zIndex: 2,
  },
  timelineIconCircleGray: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.gray,
    zIndex: 2,
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 6,
  },
  timelineTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 4,
  },
  timelineSubtitle: {
    fontSize: 14,
    color: "#9CA3AF",
    lineHeight: 20,
  },
  trialBadge: {
    backgroundColor: "#32C759BF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  trialBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.white,
  },
});

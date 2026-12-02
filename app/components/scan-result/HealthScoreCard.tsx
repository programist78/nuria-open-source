import { View, StyleSheet } from "react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { Heart } from "lucide-react-native";
import { t } from "@/const/translations";

interface HealthScoreCardProps {
  score: number;
  maxScore: number;
}

export default function HealthScoreCard({
  score,
  maxScore,
}: HealthScoreCardProps) {
  const percentage = (score / maxScore) * 100;

  return (
    <View style={styles.healthScoreCard}>
      <View style={styles.healthScoreHeader}>
        <Heart size={20} color="#FF6B9D" strokeWidth={2} />
        <Text style={styles.healthScoreTitle}>{t("healthScore")}</Text>
        <Text style={styles.healthScoreValue}>
          {score}/{maxScore}
        </Text>
      </View>
      <View style={styles.healthScoreBar}>
        <View style={[styles.healthScoreFill, { width: `${percentage}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  healthScoreCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 24,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  healthScoreHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },
  healthScoreIcon: {
    fontSize: 24,
  },
  healthScoreTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  healthScoreValue: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
  },
  healthScoreBar: {
    height: 8,
    backgroundColor: Colors.lightGray,
    borderRadius: 4,
    overflow: "hidden",
  },
  healthScoreFill: {
    height: "100%",
    backgroundColor: Colors.success,
    borderRadius: 4,
  },
});


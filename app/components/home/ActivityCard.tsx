import { View, StyleSheet, Pressable } from "react-native";
import { router } from "expo-router";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { Activity } from "lucide-react-native";
import Icon from "../Icon";
import { t } from "@/const/translations";
import { shadowBoxStyle } from "@/utils/shadowStyle";

interface ActivityCardData {
  id: number | string;
  title: string;
  time: string;
  calories: number;
  intensityLevel: string;
  durationMin: number;
}

interface ActivityCardProps {
  activity: ActivityCardData;
  onPress?: () => void;
}

export default function ActivityCard({ activity, onPress }: ActivityCardProps) {
  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push({
        pathname: "/(tabs)/home/activity-details" as any,
        params: {
          activityId: activity.id.toString(),
        },
      });
    }
  };

  const getIntensityLabel = (level: string) => {
    switch (level.toLowerCase()) {
      case "low":
        return t("intensityLow");
      case "medium":
        return t("intensityMedium");
      case "high":
        return t("intensityHigh");
      default:
        return level;
    }
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
        shadowBoxStyle(),
      ]}
      onPress={handlePress}
    >
      <View style={styles.imageContainer}>
        <Activity size={40} color={Colors.text} strokeWidth={1.5} />
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
            {activity.title}
          </Text>
          <Text style={styles.time}>{activity.time}</Text>
        </View>

        <View style={styles.info}>
          <View style={styles.caloriesRow}>
            <Icon name="calories" size={16} color={Colors.primary} />
            <Text style={styles.caloriesText}>
              {Math.abs(activity.calories)} {t("caloriesSmall")}
            </Text>
          </View>

          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Icon name="sun" size={16} color={Colors.primary} />
              <Text style={styles.detailText}>
                {t("intensity")}: {getIntensityLabel(activity.intensityLevel)}
              </Text>
            </View>

            <View style={styles.detailItem}>
              <Icon name="timer" size={16} />
              <Text style={styles.detailText}>
                {activity.durationMin} {t("mins")}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    gap: 16,
  },
  cardPressed: {
    opacity: 0.7,
  },
  imageContainer: {
    width: 80,
    minHeight: 80,
    borderRadius: 12,
    backgroundColor: Colors.lightGray + "40",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginRight: 8,
  },
  time: {
    fontSize: 13,
    color: Colors.darkGray,
  },
  info: {
    gap: 8,
  },
  caloriesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  caloriesIcon: {
    fontSize: 18,
  },
  caloriesText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
  },
  detailsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 1,
  },
  detailIcon: {
    fontSize: 14,
  },
  detailText: {
    fontSize: 13,
    color: Colors.darkGray,
    flexShrink: 1,
  },
});

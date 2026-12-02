import { View, StyleSheet, Image } from "react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";
import { shadowBoxStyle } from "@/utils/shadowStyle";

interface LoadingMealCardProps {
  imageUrl?: string | null;
  time: string;
}

export default function LoadingMealCard({
  imageUrl,
  time,
}: LoadingMealCardProps) {
  return (
    <View style={[styles.container, shadowBoxStyle(0, 2, 12, 0.06)]}>
      <View style={styles.imageContainer}>
        {imageUrl ? (
          <View style={styles.imageWrapper}>
            <Image source={{ uri: imageUrl }} style={styles.image} />
            <View style={styles.overlay} />
          </View>
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderEmoji}>🍽️</Text>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{t("analyzingFood")}</Text>
          <Text style={styles.time}>{time}</Text>
        </View>

        <Text style={styles.message}>{t("wellNotifyWhenDone")}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: Colors.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    padding: 16,
  },
  imageContainer: {
    width: 80,
    height: 80,
    borderRadius: 16,
    marginRight: 16,
  },
  imageWrapper: {
    width: "100%",
    height: "100%",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 16,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: Colors.lightGray,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
  placeholderEmoji: {
    fontSize: 40,
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    flex: 1,
  },
  time: {
    fontSize: 13,
    color: Colors.darkGray,
    marginLeft: 8,
  },
  message: {
    fontSize: 14,
    color: Colors.darkGray,
    marginTop: 8,
  },
});

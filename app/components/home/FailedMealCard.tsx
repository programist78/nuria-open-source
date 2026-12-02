import { View, StyleSheet, Pressable, Image } from "react-native";
import { router } from "expo-router";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";
import { shadowBoxStyle } from "@/utils/shadowStyle";

interface FailedMealCardProps {
  id: string;
  type: "scanned" | "barcoded";
  imageUrl?: string | null;
  time: string;
  scanningError?: string | null;
  onClose?: () => void;
}

export default function FailedMealCard({
  id,
  type,
  imageUrl,
  time,
  scanningError,
  onClose,
}: FailedMealCardProps) {
  const handleRetry = () => {
    onClose?.();
    router.push({
      pathname: "/(tabs)/scanner" as any,
      params: { id, type },
    });
  };

  const error = type === "barcoded" ? t("barcodeNotFoundText") : scanningError;

  const errorTitle =
    type === "barcoded" ? t("barcodeNotFound") : t("noFoodDetected");

  return (
    <View
      style={[styles.container, shadowBoxStyle(0, 2, 8, 0.06, "30, 30, 30")]}
    >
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
          <View style={styles.titleContainer}>
            <Text style={styles.errorTitle}>{errorTitle}</Text>
          </View>
        </View>

        <Text style={styles.subtitle}>{error || t("tryDifferentAngle")}</Text>

        <Pressable style={styles.retryButton} onPress={handleRetry}>
          <Text style={styles.retryButtonText}>{t("tapToRetry")}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "stretch",
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: Colors.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: Colors.error + "20",
  },
  imageContainer: {
    width: 120,
    flexShrink: 0,
    position: "relative",
  },
  imageWrapper: {
    width: "100%",
    flex: 1,
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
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
    flex: 1,
    backgroundColor: Colors.lightGray,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderEmoji: {
    fontSize: 40,
  },
  content: {
    flex: 1,
    padding: 12,
    justifyContent: "space-between",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  titleContainer: {
    flex: 1,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.error,
    marginBottom: 2,
  },
  time: {
    fontSize: 13,
    color: Colors.darkGray,
  },
  closeButton: {
    padding: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.darkGray,
    marginTop: 4,
  },
  retryButton: {
    backgroundColor: Colors.text,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 8,
  },
  retryButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.white,
  },
});

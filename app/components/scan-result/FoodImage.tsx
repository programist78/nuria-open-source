import { View, StyleSheet, Image } from "react-native";
import Text from "@/components/Text";

interface FoodImageProps {
  imageUrl?: string | null;
}

export default function FoodImage({ imageUrl }: FoodImageProps) {
  if (!imageUrl) return null;

  return (
    <View style={styles.imageContainer}>
      <View style={styles.imagePlaceholder}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
        ) : (
          <Text style={styles.imagePlaceholderEmoji}>🍽️</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  imageContainer: {
    alignItems: "center",
    marginBottom: 6,
  },
  imagePlaceholder: {
    width: "92%",
    height: 280,
    borderRadius: 24,
    backgroundColor: "#E8F5E9",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholderEmoji: {
    fontSize: 100,
  },
});

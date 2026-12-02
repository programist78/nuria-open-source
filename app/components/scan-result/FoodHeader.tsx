import { View, StyleSheet, Pressable } from "react-native";
import { router } from "expo-router";
import { ArrowLeft, MoreVertical } from "lucide-react-native";
import Colors from "@/constants/colors";
import { Product, toggleDeleteProductModal } from "@/store/useHomeDataStore";

interface FoodHeaderProps {
  type: Product;
  onBackPress?: () => boolean;
  fromNotification?: boolean;
}

export default function FoodHeader({
  type,
  onBackPress,
  fromNotification,
}: FoodHeaderProps) {
  const handleBackPress = () => {
    if (onBackPress && onBackPress()) {
      return;
    }

    if (fromNotification) {
      router.push("/(tabs)/home");
    } else {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.push("/(tabs)/home");
      }
    }
  };

  return (
    <>
      <View style={styles.header}>
        <Pressable onPress={handleBackPress} style={styles.backButton}>
          <ArrowLeft size={20} color={Colors.text} />
        </Pressable>
        <Pressable
          onPress={() => {
            toggleDeleteProductModal({ isOpen: true, productType: type });
          }}
          style={styles.backButton}
        >
          <MoreVertical size={20} color={Colors.text} />
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: Colors.white,
  },
});

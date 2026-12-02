import Colors from "@/constants/colors";
import {
  toggleDeleteProductModal,
  useHomeDataStore,
} from "@/store/useHomeDataStore";
import { Trash2 } from "lucide-react-native";
import { ActivityIndicator, Alert, View } from "react-native";
import { Modal, Pressable, StyleSheet } from "react-native";
import Text from "../Text";
import { deleteScannedFoodFoodMutation } from "@/api/deleteScannedFood";
import { router } from "expo-router";
import { useState } from "react";
import { deleteBarcodedFoodMutation } from "@/api/deleteBarcodedFood";
import { deleteRegisteredActivityMutation } from "@/api/deleteRegisteredActivity";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "@/const/translations";

export default function DeleteProductModal({ id }: { id?: string }) {
  const insets = useSafeAreaInsets();

  const [isLoading, setIsLoading] = useState(false);

  const deleteProductModal = useHomeDataStore(
    (state) => state.deleteProductModal
  );

  const { productType, isOpen } = deleteProductModal;

  return (
    <Modal
      visible={isOpen}
      transparent
      animationType="fade"
      onRequestClose={() =>
        toggleDeleteProductModal({ isOpen: false, productType: null })
      }
    >
      <Pressable
        style={[styles.modalOverlay, { paddingTop: insets.top + 30 }]}
        onPress={() =>
          toggleDeleteProductModal({ isOpen: false, productType: null })
        }
      >
        <View style={styles.modalContent}>
          <View style={styles.optionsContainer}>
            <Pressable
              style={({ pressed }) => [
                styles.modalOption,
                pressed && styles.modalOptionPressed,
              ]}
              disabled={isLoading}
              onPress={async () => {
                if (!productType || !id) return;

                Alert.alert(
                  t("areYouSureYouWantToDeleteThis"),
                  t("thisActionCannotBeUndone"),
                  [
                    { text: t("no"), style: "cancel" },
                    {
                      text: t("yes"),
                      style: "destructive",
                      onPress: async () => {
                        setIsLoading(true);

                        try {
                          let response;

                          if (productType === "scanned") {
                            response = await deleteScannedFoodFoodMutation({
                              scannedFoodId: id,
                            });
                            console.log("response from scanned", response);
                          } else if (productType === "barcoded") {
                            response = await deleteBarcodedFoodMutation({
                              barcodedFoodId: id,
                            });
                          } else if (productType === "activity") {
                            response = await deleteRegisteredActivityMutation({
                              registeredActivityId: id,
                            });
                          }

                          if (response?.data) {
                            toggleDeleteProductModal({
                              isOpen: false,
                              productType: null,
                            });

                            router.push("/(tabs)/home");
                          }
                        } catch (error) {
                          console.error("Error deleting product:", error);
                          Alert.alert(t("error"), t("failedToDeleteProduct"));
                        } finally {
                          setIsLoading(false);
                        }
                      },
                    },
                  ]
                );
              }}
            >
              <View style={[styles.iconContainer]}>
                {isLoading ? (
                  <ActivityIndicator size="small" color={Colors.error} />
                ) : (
                  <Trash2 size={20} color={Colors.error} />
                )}
              </View>

              <Text style={styles.modalOptionText}>{t("delete")}</Text>
            </Pressable>
          </View>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-start",
    alignItems: "flex-end",
    paddingRight: 24,
  },
  modalContent: {
    position: "relative",
    width: 220,
  },
  optionsContainer: {
    gap: 16,
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 10,
    gap: 12,
    justifyContent: "flex-start",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  modalOptionPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOptionText: {
    fontSize: 17,
    fontWeight: "600",
    color: Colors.text,
    textAlign: "right",
  },
});

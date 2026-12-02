import { Pressable, StyleSheet, Modal, View } from "react-native";
import { Activity, X, Apple } from "lucide-react-native";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import Text from "./Text";
import { t } from "@/const/translations";
import { useUserStore } from "@/store/useUserStore";
import { toggleShowInstructions } from "@/store/useHomeDataStore";

type Props = {
  modalVisible: boolean;
  setModalVisible: (modalVisible: boolean) => void;
  triggerShowIcons?: number;
};

export default function FloatingActionButton({
  modalVisible,
  setModalVisible,
  triggerShowIcons = 0,
}: Props) {
  const isScanningInstructionsShown = useUserStore(
    (state) => state.user?.isScanningInstructionsShown
  );

  console.log("isScanningInstructionsShown", isScanningInstructionsShown);

  const handleScanFood = () => {
    setModalVisible(false);
    router.push("/(tabs)/scanner" as any);

    if (!isScanningInstructionsShown) {
      toggleShowInstructions(true);
    } else {
      router.push("/(tabs)/scanner" as any);
    }
  };

  const handleRegisterActivity = () => {
    setModalVisible(false);
    router.push("/(tabs)/register-activity" as any);
  };

  return (
    <>
      {/* <View style={styles.fabContainer}>
        <EmojiFloating triggerShowIcons={triggerShowIcons} />

        <Pressable
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
          onPress={() => {
            setModalVisible(true);
          }}
        >
          <Plus size={28} color={Colors.white} strokeWidth={3} />
        </Pressable>
      </View> */}

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Pressable
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <X size={32} color={Colors.white} />
            </Pressable>

            <View style={styles.optionsContainer}>
              <Pressable
                style={({ pressed }) => [
                  styles.modalOption,
                  pressed && styles.modalOptionPressed,
                ]}
                onPress={handleScanFood}
              >
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: Colors.white },
                  ]}
                >
                  <Apple size={28} color={Colors.text} />
                </View>
                <Text style={styles.modalOptionText}>{t("addFood")}</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.modalOption,
                  pressed && styles.modalOptionPressed,
                ]}
                onPress={handleRegisterActivity}
              >
                <View
                  style={[
                    styles.iconContainer,
                    { backgroundColor: Colors.white },
                  ]}
                >
                  <Activity size={28} color={Colors.text} />
                </View>
                <Text style={styles.modalOptionText}>
                  {t("registerActivity")}
                </Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fabContainer: {
    position: "absolute",
    right: 24,
    bottom: 120,
    width: 56,
    height: 56,
    zIndex: 1000,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.text,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    position: "absolute",
    right: 0,
    bottom: 0,
  },
  fabPressed: {
    transform: [{ scale: 0.95 }],
    shadowOpacity: 0.2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-end",
    alignItems: "center",
    // paddingRight: 24,
    paddingBottom: 140,
    // paddingBottom: 182, // 56px (висота FAB) + 20px (bottom FAB) + 20px (відступ)
  },
  modalContent: {
    // position: "relative",
    width: 320,
  },
  closeButton: {
    position: "absolute",
    top: -70,
    right: 0,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  optionsContainer: {
    gap: 16,
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    gap: 16,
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
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  modalOptionText: {
    flex: 1,
    fontSize: 17,
    fontWeight: "600",
    color: Colors.text,
  },
  foodIcon: {
    position: "absolute",
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCenterPosition: {
    right: 0,
    bottom: 0,
  },
  foodIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    // shadowColor: "red",
    // shadowOffset: { width: 0, height: 0 },
    // shadowOpacity: 0.8,
    // shadowRadius: 0,
    // elevation: 5,
  },
  foodIconEmoji: {
    fontSize: 32,
  },
});

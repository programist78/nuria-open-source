import { BlurView } from "expo-blur";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Text from "../Text";
import { t } from "@/const/translations";
import { PAYWALL_THEME } from "@/constants/paywallTheme";

type Props = {
  handleClose: () => void;
  handleRestore: () => void;
};

export default function PaywallHeader({ handleClose, handleRestore }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { top: insets.top + 10 }]}>
      <Pressable onPress={handleClose} style={styles.closeButtonContainer}>
        <BlurView intensity={70} tint="light" style={styles.blurButton}>
          <Text style={styles.closeButton}>{t("comeBack")}</Text>
        </BlurView>
      </Pressable>
      <Pressable onPress={handleRestore} style={styles.restoreButtonContainer}>
        <BlurView intensity={70} tint="light" style={styles.blurButton}>
          <Text style={styles.restoreButtonText}>{t("restorePurchases")}</Text>
        </BlurView>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    zIndex: 10,
  },
  closeButtonContainer: {
    padding: 0,
  },
  blurButton: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    minWidth: 36,
    minHeight: 30,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: PAYWALL_THEME.border,
  },
  closeButton: {
    fontSize: 14,
    color: PAYWALL_THEME.text,
    fontWeight: "500",
    lineHeight: 18,
  },
  restoreButtonContainer: {
    padding: 0,
  },
  restoreButtonText: {
    fontSize: 15,
    color: PAYWALL_THEME.text,
    fontWeight: "600",
  },
});

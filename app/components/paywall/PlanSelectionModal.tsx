import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import Text from "../Text";
import { t } from "@/const/translations";
import Colors from "@/constants/colors";
import { PlanType } from "@/app/onboarding/paywall";
import { PAYWALL_THEME } from "@/constants/paywallTheme";

type Props = {
  isPlansModalVisible: boolean;
  yearlyPrice: string;
  monthlyPrice: string;
  isLoading: boolean;
  handleClosePlansModal: () => void;
  selectedPlan: PlanType;
  handleSelectPlanInModal: (plan: PlanType) => void;
  setIsPlansModalVisible: (visible: boolean) => void;
  handleContinue: () => void;
};

export default function PlanSelectionModal({
  isPlansModalVisible,
  selectedPlan,
  yearlyPrice,
  monthlyPrice,
  isLoading,
  handleContinue,
  setIsPlansModalVisible,
  handleClosePlansModal,
  handleSelectPlanInModal,
}: Props) {
  return (
    <>
      <Modal
        visible={isPlansModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={handleClosePlansModal}
      >
        <View style={styles.plansModalContainer}>
          <View style={styles.plansModalContent}>
            <Pressable
              style={styles.plansModalCloseButton}
              onPress={handleClosePlansModal}
            >
              <Text style={styles.plansModalCloseButtonText}>✕</Text>
            </Pressable>
            <Text style={styles.plansModalTitle}>{t("choosePlan")}</Text>

            {/* Yearly Plan */}
            <Pressable
              onPress={() => handleSelectPlanInModal("yearly")}
              style={[
                styles.planOption,
                selectedPlan === "yearly" && styles.planOptionSelected,
              ]}
            >
              <View style={styles.planOptionHeader}>
                <View style={styles.planOptionLeft}>
                  <View>
                    <Text style={styles.planOptionTitle}>
                      {t("yearlyPlan")}
                    </Text>
                    <Text style={styles.planOptionSubtitle}>
                      {t("freeTrial")}
                    </Text>
                  </View>
                </View>
                <Text style={styles.planOptionPrice}>{yearlyPrice}</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => handleSelectPlanInModal("monthly")}
              style={[
                styles.planOption,
                selectedPlan === "monthly" && styles.planOptionSelected,
              ]}
            >
              <View style={styles.planOptionHeader}>
                <View style={styles.planOptionLeft}>
                  <View>
                    <Text style={styles.planOptionTitle}>
                      {t("monthlyPlan")}
                    </Text>
                    <Text style={styles.planOptionSubtitle}>
                      {t("freeTrial")}
                    </Text>
                  </View>
                </View>
                <Text style={styles.planOptionPrice}>{monthlyPrice}</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => {
                // setSelectedPlan(selectedPlan);
                setIsPlansModalVisible(false);
                handleContinue();
              }}
              style={({ pressed }) => [
                styles.modalContinueButton,
                pressed && styles.pressed,
              ]}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color={Colors.white} />
              ) : (
                <Text style={styles.modalContinueButtonText}>
                  {t("startBtn")}
                </Text>
              )}
            </Pressable>

            <Pressable
              onPress={handleClosePlansModal}
              style={styles.modalGoBackButton}
            >
              <Text style={styles.modalGoBackText}>{t("goBack")}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  plansModalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  plansModalContent: {
    backgroundColor: PAYWALL_THEME.surface,
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    width: "100%",
    maxWidth: 400,
    maxHeight: "80%",
    position: "relative",
  },
  plansModalCloseButton: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  plansModalCloseButtonText: {
    fontSize: 18,
    color: PAYWALL_THEME.text,
    fontWeight: "300",
    lineHeight: 18,
  },
  plansModalTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: PAYWALL_THEME.text,
    marginBottom: 24,
    textAlign: "center",
  },
  planOption: {
    borderWidth: 2,
    borderColor: PAYWALL_THEME.border,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    backgroundColor: PAYWALL_THEME.surface,
  },
  planOptionSelected: {
    borderColor: PAYWALL_THEME.accent,
    backgroundColor: PAYWALL_THEME.accentSoftest,
  },
  planOptionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  planOptionLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  planOptionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: PAYWALL_THEME.text,
    marginBottom: 4,
  },
  planOptionSubtitle: {
    fontSize: 14,
    color: PAYWALL_THEME.textMuted,
  },
  planOptionPrice: {
    fontSize: 18,
    fontWeight: "700",
    color: PAYWALL_THEME.text,
  },
  planBadge: {
    backgroundColor: PAYWALL_THEME.successText,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  planBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.white,
  },
  modalContinueButton: {
    height: 56,
    backgroundColor: PAYWALL_THEME.accent,
    borderRadius: 999,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 16,
    shadowColor: PAYWALL_THEME.accentStrong,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 3,
  },
  modalContinueButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
  },
  modalGoBackButton: {
    paddingVertical: 12,
    alignItems: "center",
  },
  modalGoBackText: {
    fontSize: 16,
    color: PAYWALL_THEME.text,
    fontWeight: "500",
  },
  pressed: {
    opacity: 0.8,
  },
});

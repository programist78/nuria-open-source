import { router } from "expo-router";
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import Button from "@/components/Button";
import OnboardingLayout from "@/components/OnboardingLayout";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import { ROUTES } from "@/const/routes";
import { t } from "@/const/translations";
import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import Text from "@/components/Text";
import colors from "@/constants/colors";
import { useState } from "react";
import { Check, X } from "lucide-react-native";
import { changeUserInfoMutation } from "@/api/changeUserInfo";
import { checkAffiliateCodeMutation } from "@/api/checkAffiliateCode";
import { useRevenueCatStore } from "@/store/useRevenueCatStore";

export default function ReferralScreen() {
  const updateData = useOnboardingStore((state) => state.updateData);
  const nextStep = useOnboardingStore((state) => state.nextStep);
  const setHasDiscount = useRevenueCatStore((state) => state.setHasDiscount);

  const [referralCode, setReferralCode] = useState("");
  const [showText, setShowText] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setShowError(false);
    setShowText(false);
    setErrorMessage("");

    if (referralCode.trim()) {
      console.log("referralCode", referralCode);
      await updateData({ referralCode });

      try {
        const affiliateResponse = await checkAffiliateCodeMutation({
          referralCode,
        });

        console.log("affiliateResponse", affiliateResponse);

        if (affiliateResponse.data) {
          setShowError(false);
          setShowText(true);
          setHasDiscount(true);
        } else {
          // If the mutation returned false or null, it's invalid
          setShowText(false);
          setShowError(true);
          setErrorMessage(t("invalidReferralCode"));
          setHasDiscount(false);
        }
      } catch (error: any) {
        console.error(error);
        setShowText(false);
        setShowError(true);
        setHasDiscount(false);

        // Extract error message from GraphQL error
        let errorMsg = t("referralCodeFailed");
        if (error?.graphQLErrors && error.graphQLErrors.length > 0) {
          errorMsg = error.graphQLErrors[0].message || errorMsg;
        } else if (error?.networkError) {
          errorMsg = error.networkError.message || errorMsg;
        } else if (error?.message) {
          errorMsg = error.message;
        }
        setErrorMessage(errorMsg);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleContinue = useNavigationGuard(() => {
    nextStep();
    router.push(ROUTES.onboardingNotifications);
  });

  return (
    <OnboardingLayout
      title={t("enterReferralCode")}
      // progress={progress}
      footer={<Button title={t("continue")} onPress={handleContinue} />}
    >
      <View style={styles.container}>
        <View>
          <Text style={styles.subtitle}>{t("youCanSkipThisStep")}</Text>
        </View>

        <View style={styles.centerContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder={t("referralCodePlaceholder")}
              placeholderTextColor={colors.darkGray}
              value={referralCode}
              onChangeText={setReferralCode}
              autoCapitalize="characters"
            />

            <TouchableOpacity
              style={[
                styles.submitButton,
                !referralCode.trim() && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={!referralCode.trim()}
            >
              {loading ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Text
                  style={[
                    styles.submitText,
                    !referralCode.trim() && styles.submitTextDisabled,
                  ]}
                >
                  {t("submit")}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {showText ? (
            <View style={styles.codeAppliedWrapper}>
              <View style={styles.icon}>
                <Check size={14} color="white" strokeWidth={3} />
              </View>

              <Text style={styles.codeAppliedText}>{t("referralCodeApplied")}</Text>
            </View>
          ) : (
            showError && (
              <View style={styles.codeAppliedWrapper}>
                <View style={styles.icon}>
                  <X size={14} color="white" strokeWidth={3} />
                </View>

                <Text style={styles.codeAppliedText}>
                  {errorMessage || t("referralCodeFailed")}
                </Text>
              </View>
            )
          )}
        </View>
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  subtitle: {
    fontSize: 16,
    color: colors.darkGray,
    marginBottom: 20,
  },

  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
    gap: 15,
  },

  inputWrapper: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.lightGray,
    borderRadius: 20,
    paddingHorizontal: 16,
    height: 56,
  },

  input: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
  },

  submitButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.primary,
  },

  submitButtonDisabled: {
    backgroundColor: "#DADADA",
  },

  submitText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },

  submitTextDisabled: {
    color: colors.darkGray,
  },
  codeAppliedText: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "600",
  },
  codeAppliedWrapper: {
    flexDirection: "row",
    gap: 5,
  },
  icon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "black",
    alignItems: "center",
    justifyContent: "center",
  },
});

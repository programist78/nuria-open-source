import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Modal,
  Animated,
} from "react-native";
import {
  Camera,
  Sun,
  Eye,
  Target,
  Zap,
  Clock,
  CheckCircle,
  Plus,
  Star,
  ScanLine,
  ScanBarcode,
  ListChecks,
} from "lucide-react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";
import {
  toggleShowInstructions,
  useHomeDataStore,
} from "@/store/useHomeDataStore";
import { setUserData, useUserStore } from "@/store/useUserStore";
import { changeUserMutation } from "@/api/changeUser";
import { router } from "expo-router";
import { Dimensions } from "react-native";

interface AnimatedDotProps {
  isActive: boolean;
  style: any;
}

function AnimatedDot({ isActive, style }: AnimatedDotProps) {
  const scaleAnim = React.useRef(
    new Animated.Value(isActive ? 1.25 : 1)
  ).current;

  React.useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isActive ? 1.25 : 1,
      useNativeDriver: true,
      tension: 300,
      friction: 10,
    }).start();
  }, [isActive, scaleAnim]);

  return (
    <Animated.View
      style={[
        style,
        {
          transform: [{ scale: scaleAnim }],
        },
      ]}
    />
  );
}

interface PhotoInstructionsBottomSheetProps {
  currentStep?: number;
  totalSteps?: number;
}

export default function PhotoInstructionsBottomSheet({
  currentStep: initialStep = 0,
  totalSteps = 4,
}: PhotoInstructionsBottomSheetProps) {
  const [internalStep, setInternalStep] = useState(initialStep);
  const isScanningInstructionsShown = useUserStore(
    (state) => state.user?.isScanningInstructionsShown
  );

  const visible = useHomeDataStore((state) => state.showInstructions);

  const changeUserInstructions = async () => {
    try {
      const response = await changeUserMutation({
        input: {
          isScanningInstructionsShown: true,
        },
      });

      console.log("response from changeUserMutation", response);

      const currentUser = useUserStore.getState().user;
      if (currentUser) {
        setUserData({
          ...currentUser,
          isScanningInstructionsShown: true,
        });
      }
    } catch (error) {
      console.error("Error while changing user", error);
    }
  };

  useEffect(() => {
    if (visible && !isScanningInstructionsShown) {
      changeUserInstructions();

      console.log("[API Request] User viewed scanning instructions", {
        timestamp: new Date().toISOString(),
        step: internalStep,
        event: "instructions_viewed",
      });
    }
  }, [visible, isScanningInstructionsShown]);

  useEffect(() => {
    if (visible) {
      setInternalStep(initialStep);
    }
  }, [visible, initialStep]);

  const currentStep = internalStep;

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setInternalStep(currentStep + 1);
    } else {
      toggleShowInstructions(false);

      if (isScanningInstructionsShown) {
        router.push("/(tabs)/scanner");
      }
    }
  };

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return {
          title: t("getBestScan"),
          instructions: [
            { icon: Camera, text: t("holdStill") },
            { icon: Sun, text: t("useLotsOfLight") },
            { icon: Eye, text: t("ensureAllIngredientsVisible") },
          ],
          illustration: ScanLine,
        };
      case 1:
        return {
          title: t("aiAnalyzesYourFood"),
          instructions: [
            {
              icon: Target,
              text: t("ingredientsIdentified"),
            },
            { icon: Zap, text: t("takesFewSeconds") },
            {
              icon: Clock,
              text: t("seeCaloriesAndMacros"),
            },
          ],
          illustration: Target,
        };
      case 2:
        return {
          title: t("fixResultsIfNecessary"),
          instructions: [
            {
              icon: CheckCircle,
              text: t("checkAiAnalysis"),
            },
            {
              icon: Plus,
              text: t("addOrRemoveIngredients"),
            },
            {
              icon: Star,
              text: t("tapFixResults"),
            },
          ],
          illustration: ListChecks,
        };
      case 3:
        return {
          title: t("forHighestAccuracy"),
          instructions: [
            { icon: Camera, text: t("scanBarcode") },
            {
              icon: Eye,
              text: t("takePhotoOfLabel"),
            },
            {
              icon: Target,
              text: t("searchFoodDatabase"),
            },
          ],
          illustration: ScanBarcode,
        };
      default:
        return {
          title: t("getBestScan"),
          instructions: [
            { icon: Camera, text: t("holdStill") },
            { icon: Sun, text: t("useLotsOfLight") },
            { icon: Eye, text: t("ensureAllIngredientsVisible") },
          ],
          illustration: ScanLine,
        };
    }
  };

  const stepContent = getStepContent(currentStep);
  const Illustration = stepContent.illustration;

  if (!visible) return null;

  return (
    <>
      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          toggleShowInstructions(false);
        }}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => {
            toggleShowInstructions(false);
          }}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />

            <View style={styles.illustrationContainer} accessible={false}>
              <View style={styles.illustrationFrame}>
                <Illustration color={Colors.primaryBackground} size={72} strokeWidth={1.5} />
              </View>
            </View>

            <View style={styles.instructionsContainer}>
              <Text style={styles.title}>{stepContent.title}</Text>

              <View style={styles.instructionsList}>
                {stepContent.instructions.map((instruction, index) => {
                  const IconComponent = instruction.icon;
                  return (
                    <View key={index} style={styles.instructionItem}>
                      <View style={styles.iconContainer}>
                        <IconComponent
                          size={20}
                          color={Colors.text}
                          strokeWidth={2}
                        />
                      </View>
                      <Text style={styles.instructionText}>
                        {instruction.text}
                      </Text>
                    </View>
                  );
                })}
              </View>

              <View style={styles.pagination}>
                {Array.from({ length: totalSteps }).map((_, index) => {
                  const isActive = index === currentStep;
                  return (
                    <AnimatedDot
                      key={index}
                      isActive={isActive}
                      style={[styles.dot, isActive && styles.dotActive]}
                    />
                  );
                })}
              </View>
            </View>

            <View style={styles.buttonContainer}>
              <Pressable
                style={({ pressed }) => [
                  styles.nextButton,
                  pressed && styles.nextButtonPressed,
                ]}
                onPress={handleNext}
              >
                <Text style={styles.nextButtonText}>
                  {currentStep < totalSteps - 1 ? t("next") : t("done")}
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
    height: Dimensions.get("window").height,
  },
  modalHandle: {
    width: 45,
    height: 5,
    backgroundColor: Colors.gray,
    borderRadius: 4,
    alignSelf: "center",
    position: "absolute",
    top: 10,
    zIndex: 100,
  },

  illustrationContainer: {
    flex: 1,
    width: "100%",
    marginBottom: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  illustrationFrame: {
    alignItems: "center",
    justifyContent: "center",
    width: 140,
    height: 140,
    borderRadius: 28,
    backgroundColor: Colors.lightGray,
  },
  instructionsContainer: {
    paddingHorizontal: 24,
    paddingBottom: 0,
  },
  buttonContainer: {
    paddingHorizontal: 24,
    paddingTop: 0,
    paddingBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 20,
  },
  instructionsList: {
    gap: 16,
    marginBottom: 24,
  },
  instructionItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.lightGray,
    alignItems: "center",
    justifyContent: "center",
  },
  instructionText: {
    fontSize: 16,
    color: Colors.text,
    flex: 1,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginBottom: 24,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.lightGray,
  },
  dotActive: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.text,
  },
  nextButton: {
    backgroundColor: Colors.text,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  nextButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.white,
  },
});

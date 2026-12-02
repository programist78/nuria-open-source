import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Pressable,
  TextInput,
  Modal,
  Alert,
} from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import { ArrowLeft, ChevronDown } from "lucide-react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { createRegisteredActivityMutation } from "@/api/createRegisteredActivity";
import Icon from "@/components/Icon";
import { t } from "@/const/translations";
import { checkAndRequestReview } from "@/utils/reviewRequest";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  getActivityTypes,
  getIntensityLevels,
} from "@/utils/register-activity.ts";
import { shadowBoxStyle } from "@/utils/shadowStyle";

export default function RegisterActivityScreen() {
  const insets = useSafeAreaInsets();

  const [selectedActivity, setSelectedActivity] = useState<any>(null);
  const [selectedIntensity, setSelectedIntensity] = useState<any>(null);
  const [duration, setDuration] = useState("30");
  const [customCalories, setCustomCalories] = useState("");
  const [showActivityPicker, setShowActivityPicker] = useState(false);
  const [showIntensityPicker, setShowIntensityPicker] = useState(false);

  const calculateCalories = () => {
    if (!selectedActivity || !selectedIntensity || !duration) return 0;
    const baseCalories = selectedActivity.caloriesPerMin * parseInt(duration);
    return Math.round(baseCalories * selectedIntensity.multiplier);
  };

  const estimatedCalories = calculateCalories();

  const handleSave = async () => {
    try {
      if (!selectedActivity || !selectedIntensity || !duration) {
        Alert.alert(t("error"), t("pleaseFillAllFields"));
        return;
      }

      const caloriesToSave = customCalories
        ? parseInt(customCalories)
        : estimatedCalories;

      const response = await createRegisteredActivityMutation({
        input: {
          type: selectedActivity.enumValue,
          durationMin: parseInt(duration),
          intensityLevel: selectedIntensity.enumValue,
          calories: caloriesToSave,
          createdAt: new Date().toISOString(),
        },
      });

      Alert.alert(t("success"), t("activityRegisteredSuccessfully"));
      router.back();

      setTimeout(() => {
        checkAndRequestReview();
      }, 1000);
    } catch (error) {
      console.error("Error saving activity:", error);
      Alert.alert(t("error"), t("failedToRegisterActivity"));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={Colors.text} />
          </Pressable>
          <Text style={styles.title}>{t("registerActivity")}</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t("activityType")}</Text>
          <Pressable
            style={[styles.selectButton, shadowBoxStyle()]}
            onPress={() => setShowActivityPicker(true)}
          >
            <View style={styles.selectContent}>
              {selectedActivity ? (
                <>
                  <Text style={styles.selectIcon}>{selectedActivity.icon}</Text>
                  <Text style={styles.selectText}>{selectedActivity.name}</Text>
                </>
              ) : (
                <>
                  <Text style={styles.selectIcon}>🏃</Text>
                  <Text style={styles.selectPlaceholder}>
                    {t("selectAnActivity")}
                  </Text>
                </>
              )}
            </View>
            <ChevronDown size={20} color={Colors.darkGray} />
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t("durationMinutes")}</Text>
          <View style={[styles.inputContainer, shadowBoxStyle()]}>
            <Icon name="timer" size={20} />
            <TextInput
              style={styles.input}
              value={duration}
              onChangeText={setDuration}
              keyboardType="numeric"
              placeholder="30"
            />
            <Text style={styles.inputUnit}>{t("min")}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t("intensityLevel")}</Text>
          <Pressable
            style={[styles.selectButton, shadowBoxStyle()]}
            onPress={() => setShowIntensityPicker(true)}
          >
            <View style={styles.selectContent}>
              {selectedIntensity ? (
                <>
                  <Icon name="sun" size={20} />
                  <Text style={styles.selectText}>
                    {selectedIntensity.name}
                  </Text>
                </>
              ) : (
                <>
                  <Icon name="sun" size={20} />
                  <Text style={styles.selectPlaceholder}>
                    {t("selectIntensityLabel")}
                  </Text>
                </>
              )}
            </View>
            <ChevronDown size={20} color={Colors.darkGray} />
          </Pressable>
        </View>

        {selectedActivity && selectedIntensity && duration && (
          <View style={styles.estimatedCard}>
            <Text style={styles.estimatedLabel}>
              {t("estimatedCaloriesBurned")}
            </Text>
            <Text style={styles.estimatedValue}>
              {estimatedCalories} {t("kcal")}
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t("customCaloriesOptional")}</Text>
          <Text style={styles.sectionHint}>
            {t("leaveEmptyToUseEstimated")}
          </Text>
          <View style={[styles.inputContainer, shadowBoxStyle()]}>
            <Icon name="calories" size={20} />
            <TextInput
              style={styles.input}
              value={customCalories}
              onChangeText={setCustomCalories}
              keyboardType="numeric"
              placeholder={
                estimatedCalories ? estimatedCalories.toString() : "0"
              }
            />
            <Text style={styles.inputUnit}>{t("kcal")}</Text>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            bottom: insets.bottom,
          },
        ]}
      >
        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            (!selectedActivity || !duration) && styles.saveButtonDisabled,
            pressed && styles.saveButtonPressed,
            shadowBoxStyle(0, 4, 8, 0.2),
          ]}
          onPress={handleSave}
          disabled={!selectedActivity || !duration}
        >
          <Text
            style={[
              styles.saveButtonText,
              (!selectedActivity || !duration) && styles.saveButtonTextDisabled,
            ]}
          >
            {t("saveActivity")}
          </Text>
        </Pressable>
      </View>

      <Modal
        visible={showActivityPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowActivityPicker(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowActivityPicker(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{t("selectActivity")}</Text>
            <ScrollView style={styles.modalList}>
              {getActivityTypes().map((activity) => (
                <Pressable
                  key={activity.id}
                  style={({ pressed }) => [
                    styles.modalOption,
                    pressed && styles.modalOptionPressed,
                    selectedActivity?.id === activity.id &&
                      styles.modalOptionSelected,
                  ]}
                  onPress={() => {
                    setSelectedActivity(activity);
                    setShowActivityPicker(false);
                  }}
                >
                  <Text style={styles.modalOptionIcon}>{activity.icon}</Text>
                  <Text style={styles.modalOptionText}>{activity.name}</Text>
                  {selectedActivity?.id === activity.id && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={showIntensityPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowIntensityPicker(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowIntensityPicker(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{t("selectIntensity")}</Text>
            <ScrollView style={styles.modalList}>
              {getIntensityLevels().map((intensity) => (
                <Pressable
                  key={intensity.id}
                  style={({ pressed }) => [
                    styles.modalOption,
                    pressed && styles.modalOptionPressed,
                    selectedIntensity?.id === intensity.id &&
                      styles.modalOptionSelected,
                  ]}
                  onPress={() => {
                    setSelectedIntensity(intensity);
                    setShowIntensityPicker(false);
                  }}
                >
                  <Text style={styles.modalOptionText}>{intensity.name}</Text>
                  {selectedIntensity?.id === intensity.id && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  profileIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.lightGray,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  profileIconText: {
    fontSize: 28,
  },
  profileInfo: {
    flex: 1,
  },
  profileLabel: {
    fontSize: 14,
    color: Colors.darkGray,
    marginBottom: 4,
  },
  profileWeight: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.primary,
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 8,
  },
  sectionHint: {
    fontSize: 13,
    color: Colors.darkGray,
    marginBottom: 12,
  },
  selectButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  selectContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  selectIcon: {
    fontSize: 24,
  },
  selectText: {
    fontSize: 16,
    fontWeight: "500",
    color: Colors.text,
  },
  selectPlaceholder: {
    fontSize: 16,
    color: Colors.darkGray,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  inputIcon: {
    fontSize: 24,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
  },
  inputUnit: {
    fontSize: 15,
    color: Colors.darkGray,
  },
  estimatedCard: {
    backgroundColor: Colors.lightGray,
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    alignItems: "center",
  },
  estimatedLabel: {
    fontSize: 14,
    color: Colors.text,
    marginBottom: 8,
  },
  estimatedValue: {
    fontSize: 36,
    fontWeight: "700",
    color: Colors.text,
  },
  calculateButton: {
    backgroundColor: Colors.lightGray,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  calculateButtonDisabled: {
    opacity: 0.5,
  },
  calculateButtonPressed: {
    transform: [{ scale: 0.98 }],
  },
  calculateButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
  },
  calculateButtonTextDisabled: {
    color: Colors.darkGray,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
  saveButton: {
    backgroundColor: Colors.text,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  saveButtonDisabled: {
    backgroundColor: Colors.lightGray,
  },
  saveButtonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.white,
  },
  saveButtonTextDisabled: {
    color: Colors.darkGray,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    paddingBottom: 40,
    maxHeight: "70%",
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.lightGray,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
    textAlign: "center",
    marginBottom: 16,
  },
  modalList: {
    paddingHorizontal: 24,
  },
  modalOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  modalOptionPressed: {
    backgroundColor: Colors.lightGray,
  },
  modalOptionSelected: {
    backgroundColor: Colors.lightGray,
  },
  modalOptionIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  modalOptionText: {
    flex: 1,
    fontSize: 17,
    fontWeight: "500",
    color: Colors.text,
  },
  checkmark: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
  },
});

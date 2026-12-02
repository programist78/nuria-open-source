import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Pressable,
  TextInput,
  Modal,
} from "react-native";
import { useState, useEffect } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import Text from "@/components/Text";
import { useRegisteredActivityStore } from "@/store/useRegisteredActivityStore";
import {
  getRegisteredActivityQuery,
  RegisteredActivityDetailType,
} from "@/api/getRegisteredActivity";
import { changeRegisteredActivityMutation } from "@/api/changeRegisteredActivity";
import { ArrowLeft, ChevronDown, MoreVertical } from "lucide-react-native";
import { t } from "@/const/translations";
import DeleteProductModal from "@/components/scan-result/DeleteProductModal";
import { toggleDeleteProductModal } from "@/store/useHomeDataStore";
import { getIntensityLevels } from "@/utils/activity-details";
// import { getActivityTypes, getIntensityLevels } from "@/utils/activity-details";
import { shadowBoxStyle } from "@/utils/shadowStyle";
import { getActivityTypes } from "@/utils/register-activity.ts";

export default function ActivityDetailsScreen() {
  const params = useLocalSearchParams();
  const activityId = params.activityId as string | undefined;
  const insets = useSafeAreaInsets();

  const [isLoading, setIsLoading] = useState(true);
  const [activityData, setActivityData] =
    useState<RegisteredActivityDetailType | null>(null);

  const [selectedActivity, setSelectedActivity] = useState<any>(null);
  const [selectedIntensity, setSelectedIntensity] = useState<any>(null);
  const [duration, setDuration] = useState("30");
  const [calories, setCalories] = useState("0");

  const [showActivityPicker, setShowActivityPicker] = useState(false);
  const [showIntensityPicker, setShowIntensityPicker] = useState(false);

  const { getRegisteredActivity, setRegisteredActivity } =
    useRegisteredActivityStore();

  useEffect(() => {
    loadActivityData();
  }, [activityId]);

  const loadActivityData = async () => {
    const ACTIVITY_TYPES = getActivityTypes();
    const INTENSITY_LEVELS = getIntensityLevels();

    try {
      if (!activityId) {
        Alert.alert(t("error"), t("missingActivityId"));
        router.back();
        return;
      }

      const cachedData = getRegisteredActivity(activityId);
      if (cachedData) {
        setActivityData(cachedData);

        const activityType = ACTIVITY_TYPES.find(
          (a) =>
            a.enumValue === cachedData.type ||
            a.id.toLowerCase() === cachedData.type.toLowerCase() ||
            a.name.toLowerCase() === cachedData.type.toLowerCase()
        );
        setSelectedActivity(
          activityType || {
            id: "running",
            name: cachedData.type,
            icon: "🏃",
            enumValue: "RUNNING",
          }
        );

        const intensityLevel = INTENSITY_LEVELS.find(
          (i) =>
            i.enumValue === cachedData.intensityLevel ||
            i.id.toLowerCase() === cachedData.intensityLevel.toLowerCase() ||
            i.name.toLowerCase() === cachedData.intensityLevel.toLowerCase()
        );
        setSelectedIntensity(intensityLevel || INTENSITY_LEVELS[1]);

        setDuration(cachedData.durationMin.toString());
        setCalories(cachedData.calories.toString());
        setIsLoading(false);
      } else {
        setIsLoading(true);
      }

      const response = await getRegisteredActivityQuery({
        registeredActivityId: activityId,
      });

      let data: typeof cachedData | undefined;
      if (response?.data?.getRegisteredActivity) {
        data = response.data.getRegisteredActivity;
        setRegisteredActivity(activityId, data);
      }

      if (data) {
        setActivityData(data);

        const activityType = ACTIVITY_TYPES.find(
          (a) =>
            a.enumValue === data.type ||
            a.id.toLowerCase() === data.type.toLowerCase() ||
            a.name.toLowerCase() === data.type.toLowerCase()
        );
        setSelectedActivity(
          activityType || {
            id: "running",
            name: data.type,
            icon: "🏃",
            enumValue: "RUNNING",
          }
        );

        const intensityLevel = INTENSITY_LEVELS.find(
          (i) =>
            i.enumValue === data.intensityLevel ||
            i.id.toLowerCase() === data.intensityLevel.toLowerCase() ||
            i.name.toLowerCase() === data.intensityLevel.toLowerCase()
        );
        setSelectedIntensity(intensityLevel || INTENSITY_LEVELS[1]); // Default to Moderate

        setDuration(data.durationMin.toString());
        setCalories(data.calories.toString());
      }
    } catch (error) {
      console.error("Error loading activity data:", error);
      Alert.alert(t("error"), t("failedToLoadActivityData"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      if (!activityId || !selectedActivity || !selectedIntensity) return;

      await changeRegisteredActivityMutation({
        input: {
          registeredActivityId: activityId,
          type: selectedActivity.enumValue,
          durationMin: parseInt(duration),
          intensityLevel: selectedIntensity.enumValue,
          calories: parseInt(calories),
        },
      });

      const response = await getRegisteredActivityQuery({
        registeredActivityId: activityId,
      });
      if (response?.data?.getRegisteredActivity) {
        const freshData = response.data.getRegisteredActivity;
        setRegisteredActivity(activityId, freshData);
      }

      Alert.alert(t("success"), t("changesSavedSuccessfully"));
      router.back();
    } catch (error) {
      console.error("Error saving changes:", error);
      Alert.alert(t("error"), t("failedToSaveChanges"));
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>{t("loadingActivityData")}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={Colors.text} />
          </Pressable>
          <Text style={styles.title}>{t("editActivity")}</Text>

          <Pressable
            onPress={() => {
              toggleDeleteProductModal({
                isOpen: true,
                productType: "activity",
              });
            }}
            style={[styles.backButton, { marginRight: -12 }]}
          >
            <MoreVertical size={24} color={Colors.text} />
          </Pressable>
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
            <Text style={styles.inputIcon}>⏱️</Text>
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
                  <Text style={styles.selectIcon}>
                    {selectedIntensity.icon}
                  </Text>
                  <Text style={styles.selectText}>
                    {selectedIntensity.name}
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.selectIcon}>⚡</Text>
                  <Text style={styles.selectPlaceholder}>
                    {t("selectIntensity")}
                  </Text>
                </>
              )}
            </View>
            <ChevronDown size={20} color={Colors.darkGray} />
          </Pressable>
        </View>

        <View style={styles.caloriesCard}>
          <Text style={styles.caloriesLabel}>{t("caloriesBurned")}</Text>
          <View style={styles.caloriesInputWrapper}>
            <Text style={styles.caloriesIcon}>🔥</Text>
            <TextInput
              style={styles.caloriesInput}
              value={calories}
              onChangeText={setCalories}
              keyboardType="numeric"
              placeholder="0"
            />
            <Text style={styles.caloriesUnit}>{t("kcal")}</Text>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 32) }]}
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
            {t("saveChanges")}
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

      <DeleteProductModal id={activityId} />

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
                  <Text style={styles.modalOptionIcon}>{intensity.icon}</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.text,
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
  caloriesCard: {
    backgroundColor: Colors.lightGray,
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    alignItems: "center",
  },
  caloriesLabel: {
    fontSize: 14,
    color: Colors.text,
    marginBottom: 12,
    fontWeight: "500",
  },
  caloriesInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  caloriesIcon: {
    fontSize: 32,
  },
  caloriesInput: {
    fontSize: 36,
    fontWeight: "700",
    color: Colors.text,
    minWidth: 100,
    textAlign: "center",
  },
  caloriesUnit: {
    fontSize: 20,
    color: Colors.darkGray,
    fontWeight: "600",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    paddingHorizontal: 24,
    paddingTop: 16,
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

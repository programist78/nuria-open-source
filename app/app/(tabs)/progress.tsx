import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Pressable,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  Linking,
} from "react-native";
import { useState, useEffect } from "react";
import Svg, { Path } from "react-native-svg";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import {
  getWeightDynamicQuery,
  WeightDynamicType,
} from "@/api/getWeightDynamic";
import { addWeightUpdateMutation } from "@/api/addWeightUpdate";
import {
  getStatisticsByDateRangeQuery,
  StatisticsByDateRangeType,
} from "@/api/getStatisticsByDateRange";
import { getUserInfoQuery, UserInfoType } from "@/api/getUserInfo";
import Icon from "@/components/Icon";
import { t } from "@/const/translations";
import { LinearGradient } from "expo-linear-gradient";
import { useHomeDataStore } from "@/store/useHomeDataStore";
import {
  getBMIColor,
  getBMIPosition,
  getBMIStatus,
  getDateRangeForTimeframe,
  getDaysArray,
  getWeightDataForTimeframe,
} from "@/utils/progress";
import { shadowBoxStyle } from "@/utils/shadowStyle";
import { fetchCaloriesAndOpenModal } from "@/utils/fetchCaloriesAndOpenModal";

export type SelectedTimeframeType = "90days" | "6months" | "1year" | "alltime";

export default function ProgressScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] =
    useState<SelectedTimeframeType>("90days");

  const [selectedMacroTimeframe, setSelectedMacroTimeframe] = useState<
    "thisweek" | "lastweek" | "2weeks" | "3weeks"
  >("thisweek");

  const [weightDynamic, setWeightDynamic] = useState<WeightDynamicType | null>(
    null
  );
  const [userInfo, setUserInfo] = useState<UserInfoType | null>(null);
  const [statisticsData, setStatisticsData] =
    useState<StatisticsByDateRangeType | null>(null);

  const showWeightModal = useHomeDataStore((state) => state.showWeightModal);
  const setShowWeightModal = useHomeDataStore(
    (state) => state.setShowWeightModal
  );

  const [weightInput, setWeightInput] = useState("");
  const [showBMIModal, setShowBMIModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      loadStatistics();
    }
  }, [selectedMacroTimeframe]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [weightResponse, userInfoResponse] = await Promise.all([
        getWeightDynamicQuery(),
        getUserInfoQuery(),
      ]);

      if (weightResponse?.data?.getWeightDynamic) {
        setWeightDynamic(weightResponse.data.getWeightDynamic);
      }

      if (userInfoResponse?.data?.getUserInfo) {
        setUserInfo(userInfoResponse.data.getUserInfo);
      }

      await loadStatistics();
    } catch (error) {
      console.error("Error loading data:", error);
      Alert.alert(t("error"), t("failedToLoadProgressData"));
    } finally {
      setIsLoading(false);
    }
  };

  const loadStatistics = async () => {
    try {
      const { startDate, endDate } = getDateRangeForTimeframe(
        selectedMacroTimeframe
      );
      const offsetMin = -new Date().getTimezoneOffset();

      const statsResponse = await getStatisticsByDateRangeQuery({
        input: {
          startDate,
          endDate,
          offsetMin,
        },
      });

      if (statsResponse?.data?.getStatisticsByDateRange) {
        setStatisticsData(statsResponse.data.getStatisticsByDateRange);
      }
    } catch (error) {
      console.error("Error loading statistics:", error);
    }
  };

  const handleUpdateWeight = async () => {
    try {
      const weightKg = parseFloat(weightInput);
      if (isNaN(weightKg) || weightKg <= 0) {
        Alert.alert(t("error"), t("pleaseEnterValidWeight"));
        return;
      }

      await addWeightUpdateMutation({
        input: { weightKg },
      });

      // Alert.alert(t("success"), t("weightUpdatedSuccessfully"));
      setShowWeightModal(false);
      loadData();

      if (weightKg !== currentWeight) {
        await fetchCaloriesAndOpenModal({
          currentWeight: weightKg,
          previousWeight: currentWeight,
        });
      }
    } catch (error) {
      console.error("Error updating weight:", error);
      Alert.alert(t("error"), t("failedToUpdateWeight"));
    }
  };

  const currentWeight = weightDynamic?.currentWeightKg || 0;
  const heightInCm = userInfo?.heightInCm || 170;
  const heightInM = heightInCm / 100;
  const bmi = currentWeight > 0 ? currentWeight / (heightInM * heightInM) : 0;
  const bmiValue = parseFloat(bmi.toFixed(1));

  const bmiStatus = getBMIStatus(bmiValue);

  const currentGoalData = getWeightDataForTimeframe(
    weightDynamic,
    selectedTimeframe
  );
  const goalWeight = weightDynamic?.goalWeightKg || 60;
  const startWeight = weightDynamic?.startedWithWeightKg || currentWeight;

  const progressPercentage =
    startWeight && goalWeight && currentWeight
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round(
              ((startWeight - currentWeight) / (startWeight - goalWeight)) * 100
            )
          )
        )
      : 0;

  const currentCaloriesData = getDaysArray(statisticsData);
  const totalCalories = currentCaloriesData.reduce(
    (sum, day) => sum + day.calories,
    0
  );
  const hasCaloriesData = totalCalories > 0;
  const averageCalories = hasCaloriesData ? Math.round(totalCalories / 7) : 0;

  const dailyNorm = statisticsData?.calories?.dailyNorm || 2000;
  const calorieChange =
    hasCaloriesData && dailyNorm
      ? Math.round(((averageCalories - dailyNorm) / dailyNorm) * 100)
      : 0;

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>{t("loadingProgress")}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <LinearGradient
      colors={[Colors.white, Colors.white]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>{t("progress")}</Text>
          </View>

          <View style={styles.cardsRow}>
            <View style={[styles.card, shadowBoxStyle()]}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardIcon}>⚖️</Text>
                <Text style={styles.cardLabel}>{t("currentWeight")}</Text>
              </View>
              <Text style={styles.cardValue}>
                {currentWeight > 0 ? currentWeight.toFixed(1) : "—"}
              </Text>
              <Text style={styles.cardUnit}>{t("kg")}</Text>
              <Pressable
                style={styles.modifyButton}
                onPress={() => {
                  setWeightInput(currentWeight.toString());
                  setShowWeightModal(true);
                }}
              >
                <Text style={styles.modifyButtonText}>{t("modify")}</Text>
              </Pressable>
            </View>

            <View style={[styles.card, shadowBoxStyle()]}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardIcon}>📊</Text>
                <Text style={styles.cardLabel}>{t("bmi")}</Text>
                <Pressable
                  onPress={() => setShowBMIModal(true)}
                  style={styles.infoButton}
                >
                  <Text style={styles.infoButtonText}>?</Text>
                </Pressable>
              </View>
              <Text style={styles.cardValue}>
                {bmiValue > 0 ? bmiValue : "—"}
              </Text>
              <Text
                style={[styles.cardStatus, { color: getBMIColor(bmiValue) }]}
              >
                {bmiStatus}
              </Text>
              <View style={styles.bmiScale}>
                <View style={styles.bmiGradient}>
                  <View
                    style={[
                      styles.bmiSection,
                      { backgroundColor: Colors.lightBlue },
                    ]}
                  />
                  <View
                    style={[
                      styles.bmiSection,
                      { backgroundColor: Colors.primary },
                    ]}
                  />
                  <View
                    style={[
                      styles.bmiSection,
                      { backgroundColor: Colors.lightYellow },
                    ]}
                  />
                  <View
                    style={[styles.bmiSection, { backgroundColor: "#FDCB6E" }]}
                  />
                  <View
                    style={[
                      styles.bmiSection,
                      { backgroundColor: Colors.protein },
                    ]}
                  />
                </View>
                {bmiValue > 0 && (
                  <View
                    style={[
                      styles.bmiIndicator,
                      { left: `${getBMIPosition(bmiValue)}%` },
                    ]}
                  >
                    <View style={styles.bmiIndicatorDot} />
                  </View>
                )}
              </View>
              <View style={styles.bmiLabels}>
                <Text style={styles.bmiLabelText}>15</Text>
                <Text style={styles.bmiLabelText}>18.5</Text>
                <Text style={styles.bmiLabelText}>25</Text>
                <Text style={styles.bmiLabelText}>30</Text>
                <Text style={styles.bmiLabelText}>35</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("goalProgress")}</Text>

            <View style={styles.timeframeSelector}>
              {[
                { key: "90days" as const, label: t("days90") },
                { key: "6months" as const, label: t("months6") },
                { key: "1year" as const, label: t("year1") },
                { key: "alltime" as const, label: t("allTime") },
              ].map(({ key, label }) => (
                <Pressable
                  key={key}
                  onPress={() => setSelectedTimeframe(key)}
                  style={[
                    styles.timeframeButton,
                    selectedTimeframe === key && styles.timeframeButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.timeframeButtonText,
                      selectedTimeframe === key &&
                        styles.timeframeButtonTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {currentGoalData.length > 0 ? (
              <View style={[styles.chartCard, shadowBoxStyle()]}>
                <View style={styles.chartHeader}>
                  <Text style={styles.chartTitle}>{t("goalProgress")}</Text>
                </View>

                <View style={styles.lineChart}>
                  <View style={styles.yAxisLabels}>
                    {(() => {
                      const weights = currentGoalData.map((d) => d.weight);
                      const minWeight = Math.min(...weights);
                      const maxWeight = Math.max(...weights);
                      const range = maxWeight - minWeight;
                      const step = range > 0 ? range / 3 : 25;
                      return [
                        Math.ceil(maxWeight + step),
                        Math.ceil(maxWeight),
                        Math.floor(minWeight + range / 2),
                        Math.floor(minWeight),
                      ].map((value, index) => (
                        <Text
                          key={`${value}-${index}`}
                          style={styles.yAxisLabel}
                        >
                          {value}
                        </Text>
                      ));
                    })()}
                  </View>

                  <View style={styles.chartArea}>
                    {[0, 1, 2, 3].map((i) => (
                      <View key={i} style={styles.gridLine} />
                    ))}

                    <View style={styles.linePath}>
                      {currentGoalData.length > 1 && (
                        <Svg
                          style={StyleSheet.absoluteFill}
                          width="100%"
                          height="100%"
                          viewBox="0 0 100 100"
                          preserveAspectRatio="none"
                        >
                          <Path
                            d={(() => {
                              const weights = currentGoalData.map(
                                (d) => d.weight
                              );
                              const minWeight = Math.min(...weights);
                              const maxWeight = Math.max(...weights);
                              const range = maxWeight - minWeight || 1;

                              let pathData = "";
                              currentGoalData.forEach((point, index) => {
                                const normalizedWeight =
                                  ((point.weight - minWeight) / range) * 100;
                                const xCoord =
                                  (index / (currentGoalData.length - 1)) * 100;
                                const yCoord = 100 - normalizedWeight;

                                if (index === 0) {
                                  pathData = `M ${xCoord} ${yCoord}`;
                                } else {
                                  pathData += ` L ${xCoord} ${yCoord}`;
                                }
                              });

                              return pathData;
                            })()}
                            stroke={Colors.text}
                            strokeWidth="0.5"
                            fill="none"
                            vectorEffect="non-scaling-stroke"
                          />
                        </Svg>
                      )}

                      {currentGoalData.map((point, index) => {
                        const weights = currentGoalData.map((d) => d.weight);
                        const minWeight = Math.min(...weights);
                        const maxWeight = Math.max(...weights);
                        const range = maxWeight - minWeight || 1;
                        const normalizedWeight =
                          ((point.weight - minWeight) / range) * 100;
                        const left =
                          currentGoalData.length > 1
                            ? (index / (currentGoalData.length - 1)) * 100
                            : 50;

                        return (
                          <View
                            key={index}
                            style={[
                              styles.dataPoint,
                              {
                                bottom: `${normalizedWeight}%`,
                                left: `${left}%`,
                              },
                            ]}
                          />
                        );
                      })}
                    </View>

                    <View style={styles.xAxisLabels}>
                      {currentGoalData.map((point, index) => (
                        <Text key={index} style={styles.xAxisLabel}>
                          {point.date}
                        </Text>
                      ))}
                    </View>
                  </View>
                </View>
              </View>
            ) : (
              <View style={styles.emptyChart}>
                <Text style={styles.emptyChartIcon}>📈</Text>
                <Text style={styles.emptyChartTitle}>{t("noDataToShow")}</Text>
                <Text style={styles.emptyChartSubtext}>
                  {t("startTrackingWeight")}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("totalCalories")}</Text>

            <View style={styles.timeframeSelector}>
              {[
                { key: "thisweek" as const, label: t("thisWeek") },
                { key: "lastweek" as const, label: t("lastWeek") },
                { key: "2weeks" as const, label: t("weeks2Ago") },
                { key: "3weeks" as const, label: t("weeks3Ago") },
              ].map(({ key, label }) => (
                <Pressable
                  key={key}
                  onPress={() => setSelectedMacroTimeframe(key)}
                  style={[
                    styles.timeframeButton,
                    selectedMacroTimeframe === key &&
                      styles.timeframeButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.timeframeButtonText,
                      selectedMacroTimeframe === key &&
                        styles.timeframeButtonTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {hasCaloriesData ? (
              <View style={[styles.chartCard, shadowBoxStyle()]}>
                <View style={styles.caloriesHeader}>
                  <View>
                    <Text style={styles.caloriesTitle}>
                      {t("totalCalories")}
                    </Text>
                    <View style={styles.caloriesStats}>
                      <Text style={styles.caloriesValue}>
                        {averageCalories}
                      </Text>
                      <Text style={styles.caloriesUnit}>{t("cals")}</Text>
                      <View
                        style={[
                          styles.caloriesChange,
                          {
                            backgroundColor:
                              calorieChange < 0 ? "#FFE5E5" : Colors.lightGreen,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.caloriesChangeText,
                            {
                              color:
                                calorieChange < 0 ? Colors.protein : "#4CAF50",
                            },
                          ]}
                        >
                          {calorieChange > 0 ? "↑" : "↓"}{" "}
                          {Math.abs(calorieChange)}%
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                <View style={styles.barChart}>
                  <View style={styles.yAxisLabels}>
                    {(() => {
                      const maxDayCalories = Math.max(
                        ...currentCaloriesData.map((d) => d.calories),
                        0
                      );
                      const maxCalories = Math.max(
                        Math.ceil((maxDayCalories * 1.1) / 50) * 50,
                        100
                      );
                      const step = maxCalories / 4;

                      return [
                        maxCalories,
                        maxCalories - step,
                        maxCalories - step * 2,
                        maxCalories - step * 3,
                        0,
                      ].map((value) => (
                        <Text key={value} style={styles.yAxisLabel}>
                          {Math.round(value)}
                        </Text>
                      ));
                    })()}
                  </View>

                  <View style={styles.barsContainer}>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <View key={i} style={styles.gridLine} />
                    ))}

                    <View style={styles.bars}>
                      {currentCaloriesData.map((day, index) => {
                        const totalDayCalories = day.calories;

                        const maxDayCalories = Math.max(
                          ...currentCaloriesData.map((d) => d.calories),
                          0
                        );
                        const maxCalories = Math.max(
                          Math.ceil((maxDayCalories * 1.1) / 50) * 50,
                          100
                        );

                        const proteinCalories = day.protein * 4;
                        const carbsCalories = day.carbs * 4;
                        const fatsCalories = day.fats * 9;

                        const proteinPercent =
                          totalDayCalories > 0
                            ? (proteinCalories / totalDayCalories) * 100
                            : 0;
                        const carbsPercent =
                          totalDayCalories > 0
                            ? (carbsCalories / totalDayCalories) * 100
                            : 0;
                        const fatsPercent =
                          totalDayCalories > 0
                            ? (fatsCalories / totalDayCalories) * 100
                            : 0;

                        return (
                          <View key={index} style={styles.barColumn}>
                            {totalDayCalories > 0 && (
                              <View
                                style={[
                                  styles.barStack,
                                  {
                                    height: `${
                                      (totalDayCalories / maxCalories) * 100
                                    }%`,
                                  },
                                ]}
                              >
                                <View
                                  style={[
                                    styles.barSegment,
                                    {
                                      flex: fatsPercent,
                                      backgroundColor: Colors.fats,
                                    },
                                  ]}
                                />
                                <View
                                  style={[
                                    styles.barSegment,
                                    {
                                      flex: carbsPercent,
                                      backgroundColor: Colors.carbs,
                                    },
                                  ]}
                                />
                                <View
                                  style={[
                                    styles.barSegment,
                                    {
                                      flex: proteinPercent,
                                      backgroundColor: Colors.protein,
                                    },
                                  ]}
                                />
                              </View>
                            )}
                          </View>
                        );
                      })}
                    </View>

                    <View style={styles.xAxisLabels}>
                      {currentCaloriesData.map((day, index) => (
                        <Text key={index} style={styles.xAxisLabel}>
                          {day.day}
                        </Text>
                      ))}
                    </View>
                  </View>
                </View>

                <View style={styles.legend}>
                  <View style={styles.legendItem}>
                    <Icon name="protein" size={16} color={Colors.protein} />
                    <Text style={styles.legendText}>{t("protein")}</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <Icon name="carbs" size={16} color={Colors.carbs} />

                    <Text style={styles.legendText}>{t("carbs")}</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <Icon name="fats" size={16} color={Colors.fats} />
                    <Text style={styles.legendText}>{t("fats")}</Text>
                  </View>
                </View>
              </View>
            ) : (
              <View style={[styles.emptyChart, shadowBoxStyle()]}>
                <Text style={styles.emptyChartIcon}>📊</Text>
                <Text style={styles.emptyChartTitle}>{t("noDataToShow")}</Text>
                <Text style={styles.emptyChartSubtext}>
                  {t("thisWillUpdateAsYouLog")}
                </Text>
              </View>
            )}
          </View>
        </ScrollView>

        <Modal
          visible={showWeightModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowWeightModal(false)}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowWeightModal(false)}
          >
            <Pressable
              style={[styles.inputModalContent, shadowBoxStyle(0, 8, 16, 0.2)]}
              onPress={(e) => e.stopPropagation()}
            >
              <Text style={styles.inputModalTitle}>{t("updateWeight")}</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  value={weightInput}
                  onChangeText={setWeightInput}
                  keyboardType="numeric"
                  placeholder={t("enterWeight")}
                  autoFocus
                />
                <Text style={styles.inputUnit}>{t("kg")}</Text>
              </View>
              <View style={styles.inputModalButtons}>
                <Pressable
                  style={[styles.inputModalButton, styles.resetButton]}
                  onPress={() => setShowWeightModal(false)}
                >
                  <Text style={styles.resetButtonText}>{t("cancel")}</Text>
                </Pressable>
                <Pressable
                  style={[styles.inputModalButton, styles.saveButton]}
                  onPress={handleUpdateWeight}
                >
                  <Text style={styles.saveButtonText}>{t("save")}</Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>

        <Modal
          visible={showBMIModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowBMIModal(false)}
        >
          <View style={styles.bmiModalOverlay}>
            <View style={styles.bmiModalContent}>
              <View style={styles.bmiModalHeader}>
                <Text style={styles.bmiModalTitle}>{t("bmi")}</Text>
                <Pressable onPress={() => setShowBMIModal(false)}>
                  <Text style={styles.bmiModalClose}>×</Text>
                </Pressable>
              </View>

              <ScrollView
                style={styles.bmiModalScroll}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.bmiModalSection}>
                  <Text style={styles.bmiModalExplanation}>
                    {t("bmiExplanation")}{" "}
                    <Text
                      style={[
                        styles.bmiModalStatusBadge,
                        { color: getBMIColor(bmiValue) },
                      ]}
                    >
                      {bmiStatus}
                    </Text>
                  </Text>
                  <Text style={styles.bmiModalValue}>{bmiValue}</Text>
                </View>

                <View style={styles.bmiModalScale}>
                  <View style={styles.bmiGradient}>
                    <View
                      style={[
                        styles.bmiSection,
                        { backgroundColor: Colors.lightBlue },
                      ]}
                    />
                    <View
                      style={[
                        styles.bmiSection,
                        { backgroundColor: Colors.primary },
                      ]}
                    />
                    <View
                      style={[
                        styles.bmiSection,
                        { backgroundColor: Colors.lightYellow },
                      ]}
                    />
                    <View
                      style={[
                        styles.bmiSection,
                        { backgroundColor: Colors.protein },
                      ]}
                    />
                  </View>
                  {bmiValue > 0 && (
                    <View
                      style={[
                        styles.bmiIndicator,
                        { left: `${getBMIPosition(bmiValue)}%` },
                      ]}
                    >
                      <View style={styles.bmiIndicatorDot} />
                    </View>
                  )}
                </View>

                <View style={styles.bmiModalLabels}>
                  <View style={styles.bmiModalLabelItem}>
                    <View
                      style={[
                        styles.bmiModalLabelDot,
                        { backgroundColor: Colors.lightBlue },
                      ]}
                    />
                    <Text style={styles.bmiModalLabelText}>
                      {t("underweight")}
                    </Text>
                  </View>
                  <View style={styles.bmiModalLabelItem}>
                    <View
                      style={[
                        styles.bmiModalLabelDot,
                        { backgroundColor: Colors.primary },
                      ]}
                    />
                    <Text style={styles.bmiModalLabelText}>
                      {t("normalWeight")}
                    </Text>
                  </View>
                  <View style={styles.bmiModalLabelItem}>
                    <View
                      style={[
                        styles.bmiModalLabelDot,
                        { backgroundColor: Colors.lightYellow },
                      ]}
                    />
                    <Text style={styles.bmiModalLabelText}>
                      {t("overweight")}
                    </Text>
                  </View>
                  <View style={styles.bmiModalLabelItem}>
                    <View
                      style={[
                        styles.bmiModalLabelDot,
                        { backgroundColor: Colors.protein },
                      ]}
                    />
                    <Text style={styles.bmiModalLabelText}>{t("obese")}</Text>
                  </View>
                </View>

                <View style={styles.bmiModalDisclaimer}>
                  <Text style={styles.bmiModalDisclaimerTitle}>
                    {t("bmiDisclaimer")}
                  </Text>
                  <Text style={styles.bmiModalDisclaimerText}>
                    {t("bmiDisclaimerText")}
                  </Text>
                </View>

                <View style={styles.bmiModalSection}>
                  <Text style={styles.bmiModalSubtitle}>
                    {t("soThenWhyDoesBMIMatter")}
                  </Text>
                  <Text style={styles.bmiModalText}>
                    {t("bmiMatterDescription")}
                  </Text>

                  <View style={styles.bmiConditionsList}>
                    <Text style={styles.bmiConditionItem}>
                      • {t("bmiDiabetes")}
                    </Text>
                    <Text style={styles.bmiConditionItem}>
                      • {t("bmiArthritis")}
                    </Text>
                    <Text style={styles.bmiConditionItem}>
                      • {t("bmiLiverDisease")}
                    </Text>
                    <Text style={styles.bmiConditionItem}>
                      • {t("bmiCancers")}
                    </Text>
                    <Text style={styles.bmiConditionItem}>
                      • {t("bmiHighBloodPressure")}
                    </Text>
                    <Text style={styles.bmiConditionItem}>
                      • {t("bmiHighCholesterol")}
                    </Text>
                    <Text style={styles.bmiConditionItem}>
                      • {t("bmiSleepApnea")}
                    </Text>
                  </View>
                </View>

                <Pressable
                  style={styles.bmiSourceLink}
                  onPress={() =>
                    Linking.openURL("https://www.cdc.gov/bmi/about/index.html")
                  }
                >
                  <Text style={styles.bmiSourceText}>{t("source")}</Text>
                </Pressable>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: Colors.text,
  },
  cardsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 24,
  },
  card: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 8,
  },
  infoButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: "auto",
  },
  infoButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.white,
  },
  cardIcon: {
    fontSize: 20,
  },
  cardLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.darkGray,
  },
  cardValue: {
    fontSize: 48,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  cardUnit: {
    fontSize: 16,
    color: Colors.darkGray,
    marginBottom: 16,
  },
  cardStatus: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12,
  },
  modifyButton: {
    backgroundColor: Colors.text,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  modifyButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.white,
  },
  bmiScale: {
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
    position: "relative",
    overflow: "visible",
  },
  bmiGradient: {
    flexDirection: "row",
    height: "100%",
    borderRadius: 4,
    overflow: "hidden",
  },
  bmiSection: {
    flex: 1,
  },
  bmiIndicator: {
    position: "absolute",
    top: -2,
    transform: [{ translateX: -6 }],
  },
  bmiIndicatorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.text,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  bmiLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  bmiLabelText: {
    fontSize: 10,
    color: Colors.darkGray,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 16,
  },
  addButton: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.primary,
  },
  timeframeSelector: {
    flexDirection: "row",
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
    gap: 4,
  },
  timeframeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  timeframeButtonActive: {
    backgroundColor: Colors.text,
  },
  timeframeButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.darkGray,
  },
  timeframeButtonTextActive: {
    color: Colors.white,
  },
  chartCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  goalBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.secondaryBackground,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  goalBadgeIcon: {
    fontSize: 14,
  },
  goalBadgeText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.darkGray,
  },
  lineChart: {
    flexDirection: "row",
    height: 220,
    marginBottom: 20,
  },
  yAxisLabels: {
    justifyContent: "space-between",
    paddingRight: 8,
    paddingTop: 0,
    paddingBottom: 30,
  },
  yAxisLabel: {
    fontSize: 11,
    color: Colors.darkGray,
  },
  chartArea: {
    flex: 1,
    position: "relative",
  },
  gridLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.light,
  },
  linePath: {
    flex: 1,
    position: "relative",
  },
  dataPoint: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.text,
    borderWidth: 2,
    borderColor: Colors.white,
    transform: [{ translateX: -5 }, { translateY: 5 }],
  },
  xAxisLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
  },
  xAxisLabel: {
    fontSize: 11,
    color: Colors.darkGray,
    textAlign: "center",
  },
  motivationBanner: {
    backgroundColor: Colors.lightGreen,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  motivationText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2E7D32",
  },
  caloriesHeader: {
    marginBottom: 20,
  },
  caloriesTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
  },
  caloriesStats: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
  },
  caloriesValue: {
    fontSize: 32,
    fontWeight: "700",
    color: Colors.text,
  },
  caloriesUnit: {
    fontSize: 16,
    color: Colors.darkGray,
  },
  caloriesChange: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  caloriesChangeText: {
    fontSize: 14,
    fontWeight: "600",
  },
  barChart: {
    flexDirection: "row",
    height: 280,
    marginBottom: 20,
  },
  barsContainer: {
    flex: 1,
    position: "relative",
  },
  bars: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    paddingBottom: 30,
  },
  barColumn: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  barStack: {
    width: "100%",
    maxWidth: 40,
    flexDirection: "column-reverse",
    borderRadius: 6,
    overflow: "hidden",
  },
  barSegment: {
    width: "100%",
  },
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 13,
    color: Colors.text,
  },
  emptyChart: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 60,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  emptyChartIcon: {
    fontSize: 64,
    marginBottom: 20,
    opacity: 0.2,
  },
  emptyChartTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
  },
  emptyChartSubtext: {
    fontSize: 14,
    color: Colors.darkGray,
    textAlign: "center",
  },
  emptyState: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 40,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
    opacity: 0.3,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: Colors.darkGray,
    textAlign: "center",
  },
  infoCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: Colors.darkGray,
    lineHeight: 20,
    marginBottom: 16,
  },
  bmiRanges: {
    gap: 12,
  },
  bmiRangeItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  bmiRangeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  bmiRangeText: {
    fontSize: 14,
    color: Colors.text,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.darkGray,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  inputModalContent: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 24,
    margin: 24,
    width: "85%",
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
  },
  inputModalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 24,
    textAlign: "center",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.lightGray + "40",
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  input: {
    flex: 1,
    fontSize: 24,
    fontWeight: "600",
    color: Colors.text,
    paddingVertical: 16,
  },
  inputUnit: {
    fontSize: 18,
    color: Colors.darkGray,
    marginLeft: 8,
  },
  inputModalButtons: {
    flexDirection: "row",
    gap: 12,
  },
  inputModalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  resetButton: {
    backgroundColor: Colors.lightGray,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
  },
  saveButton: {
    backgroundColor: Colors.text,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.white,
  },
  bmiModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  bmiModalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 24,
    paddingBottom: 40,
    maxHeight: "90%",
  },
  bmiModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  bmiModalTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.text,
  },
  bmiModalClose: {
    fontSize: 40,
    fontWeight: "300",
    color: Colors.text,
    lineHeight: 40,
  },
  bmiModalScroll: {
    paddingHorizontal: 24,
  },
  bmiModalSection: {
    marginBottom: 24,
  },
  bmiModalExplanation: {
    fontSize: 18,
    color: Colors.text,
    marginBottom: 8,
  },
  bmiModalStatusBadge: {
    fontSize: 18,
    fontWeight: "700",
  },
  bmiModalValue: {
    fontSize: 64,
    fontWeight: "700",
    color: Colors.text,
  },
  bmiModalScale: {
    height: 12,
    borderRadius: 6,
    marginBottom: 16,
    position: "relative",
    overflow: "visible",
  },
  bmiModalLabels: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 24,
  },
  bmiModalLabelItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bmiModalLabelDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  bmiModalLabelText: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: "500",
  },
  bmiModalDisclaimer: {
    backgroundColor: Colors.background,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  bmiModalDisclaimerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 12,
  },
  bmiModalDisclaimerText: {
    fontSize: 14,
    color: Colors.darkGray,
    lineHeight: 22,
  },
  bmiModalSubtitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 12,
  },
  bmiModalText: {
    fontSize: 14,
    color: Colors.darkGray,
    lineHeight: 22,
    marginBottom: 16,
  },
  bmiConditionsList: {
    gap: 8,
  },
  bmiConditionItem: {
    fontSize: 14,
    color: Colors.darkGray,
    lineHeight: 22,
  },
  bmiSourceLink: {
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  bmiSourceText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});

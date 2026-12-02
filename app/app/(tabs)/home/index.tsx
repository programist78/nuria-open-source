import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Image,
  AppState,
} from "react-native";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";
import {
  DaysSelector,
  NutritionSlider,
  MealCard,
  ActivityCard,
  EmptyMealsState,
  LoadingMealCard,
  FailedMealCard,
} from "@/components/home";
import {
  getHomeStatisticByDayQuery,
  HomeStatisticByDayType,
} from "@/api/getHomeStatisticByDay";
import { getScannedFoodQuery } from "@/api/getScannedFood";
import { getBarcodedFoodQuery } from "@/api/getBarcodedFood";
import { useScannedFoodStore } from "@/store/useScannedFoodStore";
import { useBarcodedFoodStore } from "@/store/useBarcodedFoodStore";
import { useRegisteredActivityStore } from "@/store/useRegisteredActivityStore";
import { useProcessingStore } from "@/store/useProcessingStore";
import { useHomeDataStore } from "@/store/useHomeDataStore";
import {
  socket,
  ensureSocketConnection,
  ResultIdStatus,
} from "@/config/socket";
import { useSettingsStore } from "@/store/useSettingsStore";
import { getTodayIndex } from "@/utils/home";

type CombinedItem = {
  id: string;
  type: "scanned" | "barcoded" | "activity";
  title: string;
  time: string;
  createdAt: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fats?: number;
  imageUrl?: string | null;
  portions?: number;
  grams?: number;
  activityType?: string;
  intensityLevel?: string;
  durationMin?: number;
  status?: string;
  scanningError?: string | null;
};

export default function HomeScreen() {
  const [calendarData, setCalendarData] = useState(() => getTodayIndex());
  const [currentNutritionPage, setCurrentNutritionPage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [homeData, setHomeData] = useState<HomeStatisticByDayType | null>(null);

  const [triggerShowIcons, setTriggerShowIcons] = useState(0);
  const hasShownIconsRef = useRef(false);
  const currentDayKeyRef = useRef("");

  const addProductModal = useHomeDataStore((state) => state.addProductModal);
  const setAddProductModal = useHomeDataStore(
    (state) => state.setAddProductModal,
  );

  const selectedDayIndex = useHomeDataStore((state) => state.selectedDayIndex);
  const setSelectedDayIndex = useHomeDataStore(
    (state) => state.setSelectedDayIndex,
  );

  const getwaterTrackerSettings = useSettingsStore(
    (state) => state.getwaterTrackerSettings,
  );
  const getTodayWaterTrackerRecord = useSettingsStore(
    (state) => state.getTodayWaterTrackerRecord,
  );

  const translatedDays = useMemo(() => {
    return calendarData.days.map((dayKey) => t(dayKey as any));
  }, [calendarData.days]);

  const getLocalDayKey = useCallback(() => {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  }, []);

  const refreshCalendarIfNeeded = useCallback(
    (forceResetSelectedDay = false) => {
      const nextDayKey = getLocalDayKey();
      const hasDayChanged = currentDayKeyRef.current !== nextDayKey;

      if (!hasDayChanged && !forceResetSelectedDay) {
        return;
      }

      currentDayKeyRef.current = nextDayKey;

      const nextCalendarData = getTodayIndex();
      setCalendarData(nextCalendarData);

      if (hasDayChanged || forceResetSelectedDay) {
        setSelectedDayIndex(nextCalendarData.todayIndex);
      }
    },
    [getLocalDayKey, setSelectedDayIndex],
  );

  const { setScannedFoodFromHome } = useScannedFoodStore();
  const { setBarcodedFoodFromHome } = useBarcodedFoodStore();
  const { setRegisteredActivityFromHome } = useRegisteredActivityStore();
  const {
    processingItems,
    addProcessingItem,
    removeProcessingItem,
    removeAllTempItems,
  } = useProcessingStore();
  const { setHomeData: cacheHomeData, getHomeData: getCachedHomeData } =
    useHomeDataStore();

  const loadHomeData = useCallback(async () => {
    try {
      const today = new Date();
      const selectedDate = new Date(today);
      selectedDate.setDate(
        today.getDate() + (selectedDayIndex - calendarData.todayIndex),
      );

      const dateKey = selectedDate.toISOString().split("T")[0]; // YYYY-MM-DD

      const cachedData = getCachedHomeData(dateKey);
      if (cachedData) {
        console.log("Loading cached home data for", dateKey);
        setHomeData(cachedData);

        cachedData.scannedFoods.forEach((food) => {
          setScannedFoodFromHome(food);
        });
        cachedData.barcodedFoods.forEach((food) => {
          setBarcodedFoodFromHome(food);
        });
        cachedData.registeredActivities.forEach((activity) => {
          setRegisteredActivityFromHome(activity);
        });

        setIsLoading(false);
      } else {
        setIsLoading(true);
      }

      const offsetMin = -new Date().getTimezoneOffset();

      const response = await getHomeStatisticByDayQuery({
        input: {
          dateDay: selectedDate.toISOString(),
          offsetMin,
        },
      });

      if (response?.data?.getHomeStatisticByDay) {
        const data = response.data.getHomeStatisticByDay;
        console.log("Loaded fresh home data from API for", dateKey);

        setHomeData(data);


        cacheHomeData(dateKey, data);

        data.scannedFoods.forEach((food) => {
          setScannedFoodFromHome(food);
        });

        // Store barcoded foods in the store for later use
        data.barcodedFoods.forEach((food) => {
          setBarcodedFoodFromHome(food);
        });

        data.registeredActivities.forEach((activity) => {
          setRegisteredActivityFromHome(activity);
        });
      }
    } catch (error) {
      console.error("Error loading home data:", error);
      Alert.alert(t("error"), t("failedToLoadHomeData"));
    } finally {
      setIsLoading(false);
    }
  }, [
    selectedDayIndex,
    calendarData.todayIndex,
    setScannedFoodFromHome,
    setBarcodedFoodFromHome,
    setRegisteredActivityFromHome,
    cacheHomeData,
    getCachedHomeData,
  ]);

  useEffect(() => {
    currentDayKeyRef.current = getLocalDayKey();
    refreshCalendarIfNeeded(true);
  }, [getLocalDayKey, refreshCalendarIfNeeded]);

  useEffect(() => {
    loadHomeData();
  }, [selectedDayIndex, loadHomeData]);

  useEffect(() => {
    if (!isLoading && !hasShownIconsRef.current) {
      hasShownIconsRef.current = true;
      setTriggerShowIcons((prev) => prev + 1);
    }
  }, [isLoading]);

  useEffect(() => {
    getwaterTrackerSettings();
    getTodayWaterTrackerRecord();
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshCalendarIfNeeded();
      loadHomeData();
    }, [loadHomeData, refreshCalendarIfNeeded]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        refreshCalendarIfNeeded();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [refreshCalendarIfNeeded]);

  useEffect(() => {
    const now = new Date();
    const nextMidnight = new Date(now);
    nextMidnight.setHours(24, 0, 0, 0);

    const timeout = setTimeout(() => {
      refreshCalendarIfNeeded();
    }, nextMidnight.getTime() - now.getTime());

    return () => {
      clearTimeout(timeout);
    };
  }, [refreshCalendarIfNeeded, calendarData.dates]);

  useEffect(() => {
    ensureSocketConnection().catch((error) => {
      console.error("Failed to establish socket connection:", error);
    });

    const handleCreateScannedFood = async (data: ResultIdStatus) => {
      console.log("Received createScannedFood event:", JSON.stringify(data));
      console.log("Status type:", typeof data.status, "Value:", data.status);

      if (data.status === "IN_PROGRESS") {
        removeAllTempItems();

        addProcessingItem({
          id: data.resultId,
          type: "scanned",
          createdAt: new Date().toISOString(),
        });
      } else if (data.status === "COMPLETED") {
        console.log(`Food processing completed, resultId: ${data.resultId}`);

        removeAllTempItems();
        removeProcessingItem(data.resultId);

        try {
          const response = await getScannedFoodQuery({
            scannedFoodId: data.resultId,
          });

          if (response?.data?.getScannedFood) {
            const scannedFood = response.data.getScannedFood;
            setScannedFoodFromHome(scannedFood);

            await loadHomeData();
          }
        } catch (error) {
          console.error("Error fetching completed scanned food:", error);
        }
      } else if (data.status === "FAILED" || data.status === "ERROR") {
        console.log(
          `Food processing failed with status: ${data.status}, resultId: ${data.resultId}`,
        );

        removeAllTempItems();
        removeProcessingItem(data.resultId);

        try {
          const response = await getScannedFoodQuery({
            scannedFoodId: data.resultId,
          });

          if (response?.data?.getScannedFood) {
            const failedFood = response.data.getScannedFood;
            console.log("Fetched failed food:", failedFood);

            setScannedFoodFromHome(failedFood);

            setHomeData((prevData) => {
              if (!prevData) return prevData;

              const existingIndex = prevData.scannedFoods.findIndex(
                (f) => f.id === failedFood.id,
              );

              let updatedScannedFoods;
              if (existingIndex >= 0) {
                updatedScannedFoods = [...prevData.scannedFoods];
                updatedScannedFoods[existingIndex] = failedFood;
              } else {
                updatedScannedFoods = [failedFood, ...prevData.scannedFoods];
              }

              return {
                ...prevData,
                scannedFoods: updatedScannedFoods,
              };
            });

            console.log("Failed food added to homeData");
          }
        } catch (error) {
          console.error("Error fetching failed scanned food:", error);

          await loadHomeData();
        }
      } else {
        console.log("Unknown status received:", data.status);
      }
    };

    socket.on("createScannedFood", handleCreateScannedFood);

    const handleCreateBarcodedFood = async (data: ResultIdStatus) => {
      console.log("Received createBarcodedFood event:", JSON.stringify(data));
      console.log("Status type:", typeof data.status, "Value:", data.status);

      if (data.status === "IN_PROGRESS") {
        removeAllTempItems();

        addProcessingItem({
          id: data.resultId,
          type: "barcoded",
          createdAt: new Date().toISOString(),
        });
      } else if (data.status === "COMPLETED") {
        console.log(
          `Barcoded food processing completed, resultId: ${data.resultId}`,
        );

        removeAllTempItems();
        removeProcessingItem(data.resultId);

        console.log("Removed all processing items for completed barcoded food");

        try {
          const response = await getBarcodedFoodQuery({
            barcodedFoodId: data.resultId,
          });

          if (response?.data?.getBarcodedFood) {
            const barcodedFood = response.data.getBarcodedFood;
            setBarcodedFoodFromHome(barcodedFood);

            setHomeData((prevData) => {
              if (!prevData) return prevData;

              const existingIndex = prevData.barcodedFoods.findIndex(
                (f) => f.id === barcodedFood.id,
              );

              let updatedBarcodedFoods;
              if (existingIndex >= 0) {
                updatedBarcodedFoods = [...prevData.barcodedFoods];
                updatedBarcodedFoods[existingIndex] = barcodedFood;
              } else {
                updatedBarcodedFoods = [
                  barcodedFood,
                  ...prevData.barcodedFoods,
                ];
              }

              return {
                ...prevData,
                barcodedFoods: updatedBarcodedFoods,
              };
            });

            console.log("Completed barcoded food added to homeData");
          }
        } catch (error) {
          console.error("Error fetching completed barcoded food:", error);
        }
      } else if (data.status === "FAILED" || data.status === "ERROR") {
        console.log(
          `Barcoded food processing failed with status: ${data.status}, resultId: ${data.resultId}`,
        );

        removeAllTempItems();
        removeProcessingItem(data.resultId);

        console.log("Removed all processing items for failed barcoded food");

        try {
          const response = await getBarcodedFoodQuery({
            barcodedFoodId: data.resultId,
          });

          if (response?.data?.getBarcodedFood) {
            const failedFood = response.data.getBarcodedFood;
            console.log("Fetched failed barcoded food:", failedFood);

            setBarcodedFoodFromHome(failedFood);

            setHomeData((prevData) => {
              if (!prevData) return prevData;

              const existingIndex = prevData.barcodedFoods.findIndex(
                (f) => f.id === failedFood.id,
              );

              let updatedBarcodedFoods;
              if (existingIndex >= 0) {
                updatedBarcodedFoods = [...prevData.barcodedFoods];
                updatedBarcodedFoods[existingIndex] = failedFood;
              } else {
                updatedBarcodedFoods = [failedFood, ...prevData.barcodedFoods];
              }

              return {
                ...prevData,
                barcodedFoods: updatedBarcodedFoods,
              };
            });

            console.log("Failed barcoded food added to homeData");
          }
        } catch (error) {
          console.error("Error fetching failed barcoded food:", error);
          await loadHomeData();
        }
      } else {
        console.log("Unknown status received for barcoded food:", data.status);
      }
    };

    const handleChangeIngredients = async (data: ResultIdStatus) => {
      console.log("Received change ingredients event:", data);

      if (data.status === "IN_PROGRESS") {
        addProcessingItem({
          id: data.resultId,
          type: "scanned",
          createdAt: new Date().toISOString(),
        });
      } else if (data.status === "COMPLETED") {
        removeProcessingItem(data.resultId);

        try {
          const response = await getScannedFoodQuery({
            scannedFoodId: data.resultId,
          });
          if (response?.data?.getScannedFood) {
            const updatedFood = response.data.getScannedFood;
            setScannedFoodFromHome(updatedFood);

            await loadHomeData();
          }
        } catch (error) {
          console.error("Failed to fetch updated scanned food:", error);
        }
      } else if (data.status === "FAILED" || data.status === "ERROR") {
        removeProcessingItem(data.resultId);

        try {
          const response = await getScannedFoodQuery({
            scannedFoodId: data.resultId,
          });
          if (response?.data?.getScannedFood) {
            const failedFood = response.data.getScannedFood;
            setScannedFoodFromHome(failedFood);

            setHomeData((prevData) => {
              if (!prevData) return prevData;

              const index = prevData.scannedFoods.findIndex(
                (f) => f.id === failedFood.id,
              );
              let updatedScannedFoods = [...prevData.scannedFoods];

              if (index >= 0) updatedScannedFoods[index] = failedFood;
              else updatedScannedFoods.unshift(failedFood);

              return { ...prevData, scannedFoods: updatedScannedFoods };
            });

            await loadHomeData();
          }
        } catch (error) {
          console.error(error);
          await loadHomeData();
        }
      }
    };

    socket.on("changeScannedFoodIngredients", handleChangeIngredients);
    socket.on("changeBarcodedFoodIngredients", handleCreateBarcodedFood);

    socket.on("createBarcodedFood", handleCreateBarcodedFood);

    socket.on("fixScannedFood", handleCreateScannedFood);

    socket.on("fixBarcodedFood", handleCreateBarcodedFood);

    return () => {
      socket.off("createScannedFood", handleCreateScannedFood);
      socket.off("createBarcodedFood", handleCreateBarcodedFood);
      socket.off("fixScannedFood", handleCreateScannedFood);
      socket.off("fixBarcodedFood", handleCreateBarcodedFood);
      socket.off("changeScannedFoodIngredients", handleChangeIngredients);
      socket.off("changeBarcodedFoodIngredients", handleCreateBarcodedFood);
    };
  }, [
    loadHomeData,
    setScannedFoodFromHome,
    setBarcodedFoodFromHome,
    addProcessingItem,
    removeProcessingItem,
    removeAllTempItems,
  ]);

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getCombinedItems = (): CombinedItem[] => {
    if (!homeData) return [];

    const items: CombinedItem[] = [];

    homeData.scannedFoods
      .filter((food) => food.status !== "FAILED" && food.status !== "ERROR")
      .forEach((food) => {
        items.push({
          id: food.id,
          type: "scanned",
          title: food.title || t("noFoodDetected"),
          time: formatTime(food.createdAt),
          createdAt: food.createdAt,
          calories: food.calories,
          protein: food.proteinG,
          carbs: food.carbsG,
          fats: food.fatsG,
          imageUrl: food.imageUrl,
          portions: food.portions,
          status: food.status,
        });
      });

    homeData.barcodedFoods
      .filter((food) => food.status !== "FAILED" && food.status !== "ERROR")
      .forEach((food) => {
        items.push({
          id: food.id,
          type: "barcoded",
          title: food.title || t("noFoodDetected"),
          time: formatTime(food.createdAt),
          createdAt: food.createdAt,
          calories: food.calories,
          protein: food.proteinG,
          carbs: food.carbsG,
          fats: food.fatsG,
          imageUrl: food.imageUrl,
          grams: food.grams,
          status: food.status,
        });
      });

    homeData.registeredActivities.forEach((activity) => {
      items.push({
        id: activity.id,
        type: "activity",
        title: activity.type.charAt(0) + activity.type.slice(1).toLowerCase(),
        time: formatTime(activity.createdAt),
        createdAt: activity.createdAt,
        calories: -activity.calories,
        activityType: activity.type,
        intensityLevel: activity.intensityLevel,
        durationMin: activity.durationMin,
      });
    });

    return items.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  };

  const getFailedItems = (): CombinedItem[] => {
    if (!homeData) return [];

    const failedItems: CombinedItem[] = [];

    console.log(
      "All scanned foods statuses:",
      homeData.scannedFoods.map((f) => ({ id: f.id, status: f.status })),
    );

    const failedScanned = homeData.scannedFoods.filter(
      (food) => food.status === "FAILED" || food.status === "ERROR",
    );
    console.log("Failed scanned foods count:", failedScanned.length);

    failedScanned.forEach((food) => {
      failedItems.push({
        id: food.id,
        type: "scanned",
        title: food.title || t("noFoodDetected"),
        time: formatTime(food.createdAt),
        createdAt: food.createdAt,
        calories: 0,
        imageUrl: food.imageUrl,
        status: food.status,
        scanningError: food.scanningError,
      });
    });

    homeData.barcodedFoods
      .filter((food) => food.status === "FAILED" || food.status === "ERROR")
      .forEach((food) => {
        failedItems.push({
          id: food.id,
          type: "barcoded",
          title: food.title || t("noFoodDetected"),
          time: formatTime(food.createdAt),
          createdAt: food.createdAt,
          calories: 0,
          imageUrl: food.imageUrl,
          status: food.status,
        });
      });

    return failedItems.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  };

  const caloriesLeft = homeData?.calories.left || 0;
  const caloriesGoal = homeData?.calories.dailyNorm || 2320;
  const caloriesConsumed = caloriesGoal - caloriesLeft;
  const caloriesProgress = (caloriesConsumed / caloriesGoal) * 100;

  const macronutrients = homeData
    ? [
        {
          name: t("protein"),
          value: Number(homeData.protein.left.toFixed(1)),
          goal: homeData.protein.dailyNorm,
          unit: t("g"),
          svg: "protein" as const,
          color: Colors.protein,
          status: t("left"),
        },
        {
          name: t("carbs"),
          value: Number(homeData.carbs.left.toFixed(1)),
          goal: homeData.carbs.dailyNorm,
          unit: t("g"),
          svg: "carbs" as const,
          color: Colors.carbs,
          status: t("left"),
        },
        {
          name: t("fats"),
          value: Number(homeData.fats.left.toFixed(1)),
          goal: homeData.fats.dailyNorm,
          unit: t("g"),
          svg: "fats" as const,
          color: Colors.fats,
          status: t("left"),
        },
      ]
    : [];

  const micronutrients = homeData
    ? [
        {
          name: t("fiber"),
          value: Number(homeData.fiber.left.toFixed(1)),
          goal: homeData.fiber.dailyNorm,
          unit: t("g"),
          svg: "fiber" as const,
          color: Colors.fiber,
          status: t("left"),
        },
        {
          name: t("sugar"),
          value: Number(homeData.sugar.left.toFixed(1)),
          goal: homeData.sugar.dailyNorm,
          unit: t("g"),
          svg: "sugar" as const,
          color: Colors.sugar,
          status: t("left"),
        },
        {
          name: t("sodium"),
          value: Number(homeData.sodium.left.toFixed(1)),
          goal: homeData.sodium.dailyNorm,
          unit: t("mg"),
          svg: "sodium" as const,
          color: Colors.sodium,
          status: t("left"),
        },
      ]
    : [];

  const recentlyUploaded = getCombinedItems();
  const failedItems = getFailedItems();
  const healthScore = homeData?.healthScore || 0;

  const allItemsExist =
    processingItems.length > 0 ||
    failedItems.length > 0 ||
    recentlyUploaded.length > 0;

  if (isLoading) {
    return (
      <LinearGradient
        colors={[Colors.white, "#F7F7FF"]}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.container}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>{t("loading")}</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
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
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Image
                source={require("@/assets/images/panda2.png")}
                style={styles.mascot}
              />
              {/* ../../assets/panda2.png */}
              <Text style={styles.logoText}>{t("mealion")}</Text>
            </View>
          </View>

          <DaysSelector
            days={translatedDays}
            dates={calendarData.dates}
            selectedIndex={selectedDayIndex}
            onSelectDay={setSelectedDayIndex}
          />

          <NutritionSlider
            caloriesLeft={caloriesLeft}
            caloriesGoal={caloriesGoal}
            caloriesProgress={caloriesProgress}
            macros={macronutrients}
            micronutrients={micronutrients}
            healthScore={healthScore}
            healthScoreMax={100}
            currentPage={currentNutritionPage}
            onPageChange={setCurrentNutritionPage}
          />

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("recentlyUploaded")}</Text>

            {allItemsExist ? (
              <View style={styles.mealsList}>
                {processingItems.map((item) => (
                  <LoadingMealCard
                    key={item.id}
                    imageUrl={item.imageUrl}
                    time={formatTime(item.createdAt)}
                  />
                ))}

                {failedItems.map((item) => (
                  <FailedMealCard
                    key={item.id}
                    id={item.id}
                    type={item.type as "scanned" | "barcoded"}
                    imageUrl={item.imageUrl}
                    time={item.time}
                    scanningError={item.scanningError}
                    onClose={() => {
                      setHomeData((prevData) => {
                        if (!prevData) return prevData;

                        if (item.type === "scanned") {
                          return {
                            ...prevData,
                            scannedFoods: prevData.scannedFoods.filter(
                              (food) => food.id !== item.id,
                            ),
                          };
                        } else if (item.type === "barcoded") {
                          return {
                            ...prevData,
                            barcodedFoods: prevData.barcodedFoods.filter(
                              (food) => food.id !== item.id,
                            ),
                          };
                        }

                        return prevData;
                      });
                    }}
                  />
                ))}

                {recentlyUploaded.map((item) => {
                  if (item.type === "activity") {
                    return (
                      <ActivityCard
                        key={item.id}
                        activity={{
                          id: item.id,
                          title: item.title,
                          time: item.time,
                          calories: item.calories,
                          intensityLevel: item.intensityLevel || "Medium",
                          durationMin: item.durationMin || 0,
                        }}
                      />
                    );
                  }

                  return (
                    <MealCard
                      key={item.id}
                      meal={{
                        id: item.id,
                        name: item.title,
                        time: item.time,
                        image: item.imageUrl,
                        calories: Math.abs(item.calories),
                        protein: item.protein || 0,
                        carbs: item.carbs || 0,
                        fats: item.fats || 0,
                        type: item.type as "scanned" | "barcoded",
                      }}
                    />
                  );
                })}
              </View>
            ) : (
              <EmptyMealsState setModalVisible={setAddProductModal} />
            )}
          </View>

          <View style={{ height: 120 }} />
        </ScrollView>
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
  mascot: {
    width: 50,
    height: 50,
    // backgroundColor: "black"
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 14,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logo: {
    fontSize: 28,
  },
  logoText: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.text,
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 16,
  },
  mealsList: {
    gap: 16,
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
});

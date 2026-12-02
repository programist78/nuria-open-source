import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { router, useLocalSearchParams, useFocusEffect } from "expo-router";
import { BackHandler } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { usePreventRemove } from "@react-navigation/native";
import Colors from "@/constants/colors";
import {
  EditModal,
  FoodHeader,
  FoodImage,
  FoodReview,
  FoodTitleSection,
  NutritionSlider,
  IngredientsSection,
  AddIngredientModal,
  FooterButtons,
  DeleteProductModal,
  type Ingredient,
} from "@/components/scan-result";
import { useScannedFoodStore } from "@/store/useScannedFoodStore";
import {
  getScannedFoodQuery,
  ScannedFoodDetailType,
} from "@/api/getScannedFood";
import { changeScannedFoodMutation } from "@/api/changeScannedFood";
import Text from "@/components/Text";
import { t } from "@/const/translations";
import tokenService from "@/services/token";
import { emitWithRetry } from "@/config/socket";
import { useProcessingStore } from "@/store/useProcessingStore";
import { Pressable } from "react-native";
import { Edit2 } from "lucide-react-native";
import { ReviewType } from "@/api/getHomeStatisticByDay";
import { shadowBoxStyle } from "@/utils/shadowStyle";

const oneDecimal = (value: number) => Number(value.toFixed(1));

export default function ScanResultScreen() {
  const params = useLocalSearchParams();
  const foodId = params.foodId as string | undefined;
  const foodType = params.foodType as "scanned" | "barcoded" | undefined;

  const fromNotification = params.fromNotification === "true";

  const [isLoading, setIsLoading] = useState(true);
  const [foodData, setFoodData] = useState<ScannedFoodDetailType | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const [foodName, setFoodName] = useState("");
  const [servings, setServings] = useState("1");
  const [protein, setProtein] = useState("0");
  const [carbs, setCarbs] = useState("0");
  const [fats, setFats] = useState("0");
  const [calories, setCalories] = useState("0");
  const [fiber, setFiber] = useState("0");
  const [sugar, setSugar] = useState("0");
  const [sodium, setSodium] = useState("0");
  const [review, setReview] = useState<ReviewType | undefined>(undefined);
  const [grams, setGrams] = useState<string | null>(null);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [timestamp, setTimestamp] = useState("");

  const { getScannedFood, setScannedFood } = useScannedFoodStore();
  const { addProcessingItem } = useProcessingStore();

  const initialValuesRef = useRef<{
    foodName: string;
    servings: string;
    protein: string;
    carbs: string;
    fats: string;
    calories: string;
    fiber: string;
    sugar: string;
    sodium: string;
    ingredients: Ingredient[];
  } | null>(null);

  const isExitingRef = useRef(false);

  const [addIngredientModal, setAddIngredientModal] = useState(false);
  const [newIngredientName, setNewIngredientName] = useState("");
  const [newIngredientCalories, setNewIngredientCalories] = useState("");
  const [newIngredientPortion, setNewIngredientPortion] = useState("");

  const [editingIngredientId, setEditingIngredientId] = useState<number | null>(
    null,
  );

  const [showFoodNameModal, setShowFoodNameModal] = useState(false);
  const [showServingsModal, setShowServingsModal] = useState(false);
  const [showCaloriesModal, setShowCaloriesModal] = useState(false);
  const [showProteinModal, setShowProteinModal] = useState(false);
  const [showCarbsModal, setShowCarbsModal] = useState(false);
  const [showFatsModal, setShowFatsModal] = useState(false);
  const [showFiberModal, setShowFiberModal] = useState(false);
  const [showSugarModal, setShowSugarModal] = useState(false);
  const [showSodiumModal, setShowSodiumModal] = useState(false);
  const [showGramsModal, setShowGramsModal] = useState(false);

  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    loadFoodData();
  }, [foodId]);

  const loadFoodData = async () => {
    try {
      if (foodType !== "scanned" || !foodId) {
        Alert.alert(t("error"), t("invalidFoodType"));
        if (router.canGoBack()) {
          router.back();
        } else {
          router.push("/(tabs)/home");
        }
        return;
      }

      const cachedData = getScannedFood(foodId);
      if (cachedData) {
        console.log("Loading cached scanned food data");
        setFoodData(cachedData);
        setImageUrl(cachedData.imageUrl);
        setFoodName(cachedData.title);
        setGrams(
          cachedData.grams && cachedData.grams > 0
            ? cachedData.grams.toString()
            : null,
        );
        setReview(cachedData.review);
        setServings(cachedData.portions.toString());
        setCalories(cachedData.calories.toString());
        setProtein(cachedData.proteinG.toString());
        setCarbs(cachedData.carbsG.toString());
        setFats(cachedData.fatsG.toString());
        setFiber(cachedData.fiberG.toString());
        setSugar(cachedData.sugarG.toString());
        setSodium(cachedData.sodiumMg.toString());

        const date = new Date(cachedData.createdAt);
        const formattedTime = date.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        });
        setTimestamp(formattedTime);

        const mappedIngredients: Ingredient[] = cachedData.ingredients.map(
          (ing, index) => ({
            id: index + 1,
            name: ing.title,
            calories: ing.calories.toString(),
            portion: ing.portion,
          }),
        );
        setIngredients(mappedIngredients);

        initialValuesRef.current = {
          foodName: cachedData.title,
          servings: cachedData.portions.toString(),
          protein: cachedData.proteinG.toString(),
          carbs: cachedData.carbsG.toString(),
          fats: cachedData.fatsG.toString(),
          calories: cachedData.calories.toString(),
          fiber: cachedData.fiberG.toString(),
          sugar: cachedData.sugarG.toString(),
          sodium: cachedData.sodiumMg.toString(),
          ingredients: mappedIngredients,
        };

        setIsLoading(false);
      } else {
        setIsLoading(true);
      }

      const response = await getScannedFoodQuery({ scannedFoodId: foodId });
      console.log("response", response);

      let data: ScannedFoodDetailType | undefined;

      if (response?.data?.getScannedFood) {
        data = response.data.getScannedFood;
        setScannedFood(foodId, data);
        console.log("Loaded fresh scanned food data from API");
      }

      if (data) {
        setFoodData(data);
        setImageUrl(data.imageUrl);
        setFoodName(data.title);
        setGrams(data.grams && data.grams > 0 ? data.grams.toString() : null);
        setReview(data.review);
        setServings(data.portions.toString());
        setCalories(data.calories.toString());
        setProtein(data.proteinG.toString());
        setCarbs(data.carbsG.toString());
        setFats(data.fatsG.toString());
        setFiber(data.fiberG.toString());
        setSugar(data.sugarG.toString());
        setSodium(data.sodiumMg.toString());

        const date = new Date(data.createdAt);
        const formattedTime = date.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        });
        setTimestamp(formattedTime);

        const mappedIngredients: Ingredient[] = data.ingredients.map(
          (ing, index) => ({
            id: index + 1,
            name: ing.title,
            calories: ing.calories.toString(),
            portion: ing.portion,
          }),
        );
        setIngredients(mappedIngredients);

        if (!initialValuesRef.current) {
          initialValuesRef.current = {
            foodName: data.title,
            servings: data.portions.toString(),
            protein: data.proteinG.toString(),
            carbs: data.carbsG.toString(),
            fats: data.fatsG.toString(),
            calories: data.calories.toString(),
            fiber: data.fiberG.toString(),
            sugar: data.sugarG.toString(),
            sodium: data.sodiumMg.toString(),
            ingredients: mappedIngredients,
          };
        }
      }
    } catch (error) {
      console.error("Error loading food data:", error);
      Alert.alert(t("error"), t("failedToLoadFoodData"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDone = async () => {
    try {
      if (!foodId) return;

      const input = {
        scannedFoodId: foodId,
        title: foodName,
        portions: parseFloat(servings),
        calories: parseFloat(calories),
        proteinG: parseFloat(protein),
        carbsG: parseFloat(carbs),
        fatsG: parseFloat(fats),
        fiberG: parseFloat(fiber),
        sugarG: parseFloat(sugar),
        sodiumMg: parseFloat(sodium),
        imageUrl: imageUrl || undefined,
        grams: grams ? Number(grams) : undefined,
        ingredients: ingredients.map((ing) => ({
          title: ing.name,
          calories: parseFloat(ing.calories),
          portion: ing.portion,
        })),
      };
      console.log("input before changeScannedFoodResponse", input);

      const changeScannedFoodResponse = await changeScannedFoodMutation({
        input,
      });

      console.log("changeScannedFoodResponse", changeScannedFoodResponse);

      const response = await getScannedFoodQuery({ scannedFoodId: foodId });
      console.log("response from getScannedFoodQuery", response);

      if (response?.data?.getScannedFood) {
        const freshData = response.data.getScannedFood;
        setScannedFood(foodId, freshData);
        console.log(
          "Updated scanned food in store with fresh data from API:",
          foodId,
        );
      }

      Alert.alert(t("success"), t("changesSavedSuccessfully"));
      console.log("router.canGoBack()", router.canGoBack());
      if (router.canGoBack()) {
        router.back();
      } else {
        router.push("/(tabs)/home");
      }
    } catch (error) {
      console.error("Error saving changes:", error);
      Alert.alert(t("error"), t("failedToSaveChanges"));
    }
  };

  const handleSaveIngredients = async () => {
    if (!foodId || !ingredients.length) return;

    if (!foodData) {
      Alert.alert(t("error"), t("foodDataNotLoaded"));
      console.error("foodData is null, cannot save ingredients");
      return;
    }

    const newIngredients = ingredients.map((ing) => ({
      title: ing.name,
      calories: Number(ing.calories),
      portion: ing.portion,
    }));

    const originalIngredientsPayload = foodData.ingredients.map((ing) => ({
      title: ing.title,
      calories: ing.calories,
      portion: ing.portion,
    }));

    const isEqual =
      newIngredients.length === originalIngredientsPayload.length &&
      newIngredients.every(
        (ing, idx) =>
          ing.title === originalIngredientsPayload[idx].title &&
          ing.calories === originalIngredientsPayload[idx].calories &&
          ing.portion === originalIngredientsPayload[idx].portion,
      );

    if (isEqual) {
      console.log("Ingredients unchanged, socket emit skipped");
      return;
    }

    try {
      const token = await tokenService.get();
      if (!token) {
        console.error("No token available");
        return;
      }

      const success = await emitWithRetry("changeScannedFoodIngredients", {
        token,
        scannedFoodId: foodId,
        newIngredients,
      });

      if (success) {
        const createdAt = new Date().toISOString();
        addProcessingItem({
          id: foodId,
          type: foodType || "scanned",
          createdAt,
          imageUrl: imageUrl || undefined,
        });
      } else {
        console.error("Failed to emit changeScannedFoodIngredients event");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleFixIssue = () => {
    router.push({
      pathname: "/(tabs)/fix-issue" as any,
      params: { id: foodId, type: foodType },
    });
  };

  const handleDeleteIngredient = (id: number) => {
    setIngredients(ingredients.filter((item) => item.id !== id));
  };

  const handleAddIngredient = () => {
    if (
      newIngredientName.trim() &&
      newIngredientCalories.trim() &&
      newIngredientPortion.trim()
    ) {
      if (editingIngredientId !== null) {
        setIngredients(
          ingredients.map((ing) =>
            ing.id === editingIngredientId
              ? {
                  id: ing.id,
                  name: newIngredientName.trim(),
                  calories: newIngredientCalories.trim(),
                  portion: newIngredientPortion.trim(),
                }
              : ing,
          ),
        );
        setEditingIngredientId(null);
      } else {
        const newIngredient: Ingredient = {
          id: Date.now(),
          name: newIngredientName.trim(),
          calories: newIngredientCalories.trim(),
          portion: newIngredientPortion.trim(),
        };
        setIngredients([...ingredients, newIngredient]);
      }
      setNewIngredientName("");
      setNewIngredientCalories("");
      setNewIngredientPortion("");
      setAddIngredientModal(false);
    }
  };

  const handleEditIngredient = (ingredient: Ingredient) => {
    setEditingIngredientId(ingredient.id);
    setNewIngredientName(ingredient.name);
    setNewIngredientCalories(ingredient.calories);
    setNewIngredientPortion(ingredient.portion);
    setAddIngredientModal(true);
  };

  const handleCloseIngredientModal = () => {
    setAddIngredientModal(false);
    setEditingIngredientId(null);
    setNewIngredientName("");
    setNewIngredientCalories("");
    setNewIngredientPortion("");
  };

  const updatePortions = (newValue: number, field: "portions" | "grams") => {
    if (!foodData) return;
    const grams = foodData.grams || 0;

    const previousPortions = field === "portions" ? foodData.portions : grams;
    const ratio = newValue / previousPortions;

    const updatedIngredientItems = ingredients.map((ingredient) => ({
      ...ingredient,
      calories: String(oneDecimal((Number(ingredient.calories) || 0) * ratio)),
    }));

    const updatedFoodIngredients = foodData.ingredients.map((ingredient) => ({
      ...ingredient,
      calories: oneDecimal(ingredient.calories * ratio),
    }));

    const updated = {
      ...foodData,
      calories: oneDecimal((foodData.calories / previousPortions) * newValue),
      proteinG: oneDecimal((foodData.proteinG / previousPortions) * newValue),
      carbsG: oneDecimal((foodData.carbsG / previousPortions) * newValue),
      fatsG: oneDecimal((foodData.fatsG / previousPortions) * newValue),
      fiberG: oneDecimal((foodData.fiberG / previousPortions) * newValue),
      sugarG: oneDecimal((foodData.sugarG / previousPortions) * newValue),
      sodiumMg: oneDecimal((foodData.sodiumMg / previousPortions) * newValue),
      ingredients: updatedFoodIngredients,
    };

    if (field === "portions") {
      updated.portions = newValue;
      updated.grams =
        foodData.grams != null
          ? (foodData.grams / previousPortions) * newValue
          : null;
    } else {
      updated.grams = newValue;
    }

    setFoodData(updated);
    setIngredients(updatedIngredientItems);

    setServings(String(updated.portions));
    setGrams(String(updated.grams));
    setCalories(String(updated.calories));
    setProtein(String(updated.proteinG));
    setCarbs(String(updated.carbsG));
    setFats(String(updated.fatsG));
    setFiber(String(updated.fiberG));
    setSugar(String(updated.sugarG));
    setSodium(String(updated.sodiumMg));
  };

  const hasUnsavedChanges = useMemo(() => {
    if (!initialValuesRef.current) return false;

    const initial = initialValuesRef.current;

    if (
      foodName !== initial.foodName ||
      servings !== initial.servings ||
      protein !== initial.protein ||
      carbs !== initial.carbs ||
      fats !== initial.fats ||
      calories !== initial.calories ||
      fiber !== initial.fiber ||
      sugar !== initial.sugar ||
      sodium !== initial.sodium
    ) {
      return true;
    }

    if (ingredients.length !== initial.ingredients.length) {
      return true;
    }

    for (let i = 0; i < ingredients.length; i++) {
      const current = ingredients[i];
      const orig = initial.ingredients[i];
      if (
        current.name !== orig.name ||
        current.calories !== orig.calories ||
        current.portion !== orig.portion
      ) {
        return true;
      }
    }

    return false;
  }, [
    foodName,
    servings,
    protein,
    carbs,
    fats,
    calories,
    fiber,
    sugar,
    sodium,
    ingredients,
  ]);

  const handleBackPress = useCallback(() => {
    if (hasUnsavedChanges && !isExitingRef.current) {
      Alert.alert(t("unsavedChangesTitle"), "", [
        {
          text: t("unsavedChangesNo"),
          style: "cancel",
          onPress: () => {
            isExitingRef.current = true;
            if (router.canGoBack()) {
              router.back();
            } else {
              router.push("/(tabs)/home");
            }
          },
        },
        {
          text: t("unsavedChangesYes"),
          onPress: async () => {
            isExitingRef.current = true;
            await handleSaveIngredients();
            await handleDone();
          },
        },
      ]);
      return true;
    }

    return false;
  }, [hasUnsavedChanges, handleDone, handleSaveIngredients]);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        return handleBackPress();
      };

      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress,
      );

      return () => {
        subscription.remove();
      };
    }, [handleBackPress]),
  );

  const navigation = useNavigation();
  usePreventRemove(hasUnsavedChanges, ({ data }) => {
    // if (fromNotification) {
    //   return;
    // }

    if (isExitingRef.current) {
      navigation.dispatch(data.action);
      return;
    }
    Alert.alert(t("unsavedChangesTitle"), "", [
      {
        text: t("unsavedChangesNo"),
        style: "cancel",
        onPress: () => {
          isExitingRef.current = true;
          navigation.dispatch(data.action);
        },
      },
      {
        text: t("unsavedChangesYes"),
        onPress: async () => {
          isExitingRef.current = true;
          await handleSaveIngredients();
          try {
            if (!foodId) return;
            await changeScannedFoodMutation({
              input: {
                scannedFoodId: foodId,
                title: foodName,
                portions: parseFloat(servings),
                calories: parseFloat(calories),
                proteinG: parseFloat(protein),
                carbsG: parseFloat(carbs),
                fatsG: parseFloat(fats),
                fiberG: parseFloat(fiber),
                sugarG: parseFloat(sugar),
                sodiumMg: parseFloat(sodium),
                imageUrl: imageUrl || undefined,
                ingredients: ingredients.map((ing) => ({
                  title: ing.name,
                  calories: parseFloat(ing.calories),
                  portion: ing.portion,
                })),
              },
            });
            navigation.dispatch(data.action);
          } catch (error) {
            console.error("Error saving changes:", error);
            isExitingRef.current = false;
            Alert.alert(t("error"), t("failedToSaveChanges"));
          }
        },
      },
    ]);
  });

  useEffect(() => {
    navigation.setOptions({
      gestureEnabled: !fromNotification,
    });
  }, [navigation, fromNotification]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>{t("loadingFoodData")}</Text>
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
        <FoodHeader
          type="scanned"
          onBackPress={handleBackPress}
          fromNotification={fromNotification}
        />

        <FoodImage imageUrl={imageUrl} />

        <FoodReview review={review} type={"scanned"} id={foodId} />

        <FoodTitleSection
          foodName={foodName}
          onEditFoodName={() => setShowFoodNameModal(true)}
          servings={servings}
          onEditServings={() => setShowServingsModal(true)}
          timestamp={timestamp}
        />

        {grams && (
          <View style={styles.gramsSection}>
            <Text style={styles.gramsLabel}>{t("totalWeight")}</Text>
            <Pressable
              style={[
                styles.gramsValue,
                shadowBoxStyle(0, 8, 22, 0.09, "20, 180, 127"),
              ]}
              onPress={() => setShowGramsModal(true)}
            >
              <Text style={styles.gramsText}>
                {grams}
                {t("g")}
              </Text>
              <Edit2 size={16} color={Colors.text} strokeWidth={2.5} />
            </Pressable>
          </View>
        )}



        <NutritionSlider
          calories={calories}
          protein={protein}
          carbs={carbs}
          fats={fats}
          fiber={fiber}
          sugar={sugar}
          sodium={sodium}
          onEditCalories={() => setShowCaloriesModal(true)}
          onEditProtein={() => setShowProteinModal(true)}
          onEditCarbs={() => setShowCarbsModal(true)}
          onEditFats={() => setShowFatsModal(true)}
          onEditFiber={() => setShowFiberModal(true)}
          onEditSugar={() => setShowSugarModal(true)}
          onEditSodium={() => setShowSodiumModal(true)}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />

        <IngredientsSection
          ingredients={ingredients}
          onAddIngredient={() => {
            setEditingIngredientId(null);
            setNewIngredientName("");
            setNewIngredientCalories("");
            setNewIngredientPortion("");
            setAddIngredientModal(true);
          }}
          onDeleteIngredient={handleDeleteIngredient}
          onEditIngredient={handleEditIngredient}
        />

        <View style={{ height: 100 }} />
      </ScrollView>

      <EditModal
        visible={showFoodNameModal}
        title={t("foodName")}
        value={foodName}
        onChangeText={setFoodName}
        onClose={() => setShowFoodNameModal(false)}
        onSave={(name) => {
          setFoodName(name);
        }}
        unit=""
        keyBoardType="default"
      />
      <EditModal
        visible={showServingsModal}
        title={t("servings")}
        value={servings}
        onChangeText={setServings}
        onClose={() => {
          setShowServingsModal(false);
        }}
        onSave={(localValue) => {
          setServings(localValue);
          updatePortions(Number(localValue), "portions");
        }}
        unit="servings"
        validate={(value) => {
          const trimmed = value.trim();
          if (trimmed === "" || trimmed === "." || trimmed === "-") {
            return true;
          }
          const numValue = Number(trimmed);
          if (isNaN(numValue) || !isFinite(numValue)) {
            return true;
          }
          return numValue < 1 || numValue > 1000;
        }}
      />
      {grams && (
        <EditModal
          visible={showGramsModal}
          title={t("totalWeight")}
          value={grams}
          onChangeText={setGrams}
          onSave={(newValue) => {
            updatePortions(Number(newValue), "grams");
          }}
          onClose={() => setShowGramsModal(false)}
          unit={t("g")}
          validate={(value) => {
            const trimmed = value.trim();
            if (trimmed === "" || trimmed === "." || trimmed === "-") {
              return true;
            }
            const numValue = Number(trimmed);
            if (isNaN(numValue) || !isFinite(numValue)) {
              return true;
            }
            return numValue < 1 || numValue > 100000;
          }}
        />
      )}

      <EditModal
        visible={showCaloriesModal}
        title={t("calories")}
        value={calories}
        onChangeText={setCalories}
        onClose={() => setShowCaloriesModal(false)}
        onSave={(calories) => {
          setCalories(calories);
        }}
        unit={t("kcal")}
      />

      <EditModal
        visible={showProteinModal}
        title={t("protein")}
        value={protein}
        onChangeText={setProtein}
        onSave={(newValue) => {
          setProtein(newValue);
        }}
        onClose={() => setShowProteinModal(false)}
        unit={t("g")}
      />

      <EditModal
        visible={showCarbsModal}
        title={t("carbs")}
        value={carbs}
        onChangeText={setCarbs}
        onSave={(newValue) => {
          setCarbs(newValue);
        }}
        onClose={() => setShowCarbsModal(false)}
        unit={t("g")}
      />

      <EditModal
        visible={showFatsModal}
        title={t("fats")}
        value={fats}
        onChangeText={setFats}
        onSave={(newValue) => {
          setFats(newValue);
        }}
        onClose={() => setShowFatsModal(false)}
        unit={t("g")}
      />

      <EditModal
        visible={showFiberModal}
        title={t("fiber")}
        value={fiber}
        onChangeText={setFiber}
        onSave={(newValue) => {
          setFiber(newValue);
        }}
        onClose={() => setShowFiberModal(false)}
        unit={t("g")}
      />

      <EditModal
        visible={showSugarModal}
        title={t("sugar")}
        value={sugar}
        onChangeText={setSugar}
        onSave={(newValue) => {
          setSugar(newValue);
        }}
        onClose={() => setShowSugarModal(false)}
        unit={t("g")}
      />

      <EditModal
        visible={showSodiumModal}
        title={t("sodium")}
        value={sodium}
        onChangeText={setSodium}
        onSave={(newValue) => {
          setSodium(newValue);
        }}
        onClose={() => setShowSodiumModal(false)}
        unit={t("mg")}
      />

      <AddIngredientModal
        visible={addIngredientModal}
        name={newIngredientName}
        calories={newIngredientCalories}
        portion={newIngredientPortion}
        onChangeName={setNewIngredientName}
        onChangeCalories={setNewIngredientCalories}
        onChangePortion={setNewIngredientPortion}
        onAdd={handleAddIngredient}
        onClose={handleCloseIngredientModal}
        isEditMode={editingIngredientId !== null}
      />

      <DeleteProductModal id={foodId} />

      <FooterButtons
        onFixIssue={handleFixIssue}
        onDone={async () => {
          isExitingRef.current = true;
          await handleSaveIngredients();
          await handleDone();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 50,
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
  gramsSection: {
    marginHorizontal: 24,
    marginBottom: 12,
  },
  gramsLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  gramsValue: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.04)",
  },
  gramsText: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text,
    flex: 1,
  },
  gramsEdit: {
    fontSize: 18,
  },
});

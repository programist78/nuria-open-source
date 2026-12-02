import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Pressable,
  Alert,
  Linking,
  ActivityIndicator,
} from "react-native";
import { useState, useEffect } from "react";
import {
  Globe,
  Mail,
  FileText,
  Shield,
  LogOut,
  Trash2,
  GlassWater,
  Bell,
} from "lucide-react-native";
import { MessageSquarePlus as Request } from "lucide-react-native";
import { useRouter } from "expo-router";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { LANGUAGES } from "@/constants/languages";
import { t } from "@/const/translations";
import { useLocale } from "@/contexts/LocaleContext";
import { useUserStore } from "@/store/useUserStore";
import {
  getDailyRecommendationsQuery,
  DailyRecommendationsType,
} from "@/api/getDailyRecommendations";
import { getUserInfoQuery, UserInfoType } from "@/api/getUserInfo";
import { changeDailyRecommendationsMutation } from "@/api/changeDailyRecommendations";
import { changeUserInfoMutation } from "@/api/changeUserInfo";
import { deleteAccountMutation } from "@/api/deleteAccount";
import {
  GenderEnum,
  GoalEnum,
  SpecificDietEnum,
  HowManyWorkoutsEnum,
} from "@/api/saveUserInfo";
import {
  SettingItem,
  SettingItemWithIcon,
  InputModal,
  LanguagePickerModal,
  RequestFeatureModal,
} from "@/components/settings";
import { LinearGradient } from "expo-linear-gradient";
import InfoPickerModal, { PickerItem } from "@/components/settings/InfoPicker";
import HeightPickerModal from "@/components/settings/HeightPickerModal";
import { WaterTrackerModal } from "@/components/settings/WaterTrackerModal";
import { renderWorkoutIcon } from "../../onboarding/workouts";
import { shadowBoxStyle } from "@/utils/shadowStyle";
import { fetchCaloriesAndOpenModal } from "@/utils/fetchCaloriesAndOpenModal";

export default function SettingsScreen() {
  const router = useRouter();
  const logout = useUserStore((state) => state.logout);
  const { locale, setLocale } = useLocale();

  const [isLoading, setIsLoading] = useState(true);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [showGenderPicker, setShowGenderPicker] = useState(false);
  const [showHeightPicker, setShowHeightPicker] = useState(false);
  const [showGoalPicker, setShowGoalPicker] = useState(false);
  const [showDietPicker, setShowDietPicker] = useState(false);
  const [showActivityPicker, setShowActivityPicker] = useState(false);
  const [showWeightGoalModal, setShowWeightGoalModal] = useState(false);
  const [showCurrentWeightModal, setShowCurrentWeightModal] = useState(false);
  const [showCaloriesModal, setShowCaloriesModal] = useState(false);
  const [showCarbsModal, setShowCarbsModal] = useState(false);
  const [showFatsModal, setShowFatsModal] = useState(false);
  const [showProteinModal, setShowProteinModal] = useState(false);
  const [showWaterTrackerModal, setWaterTrackerModal] = useState(false);
  const [showRequestFeatureModal, setShowRequestFeatureModal] = useState(false);

  const [userInfo, setUserInfo] = useState<UserInfoType | null>(null);
  const [dailyRecommendations, setDailyRecommendations] =
    useState<DailyRecommendationsType | null>(null);

  const [weightGoal, setWeightGoal] = useState("");
  const [currentWeight, setCurrentWeight] = useState("");
  const [caloriesGoal, setCaloriesGoal] = useState("");
  const [carbsGoal, setCarbsGoal] = useState("");
  const [fatsGoal, setFatsGoal] = useState("");
  const [proteinGoal, setProteinGoal] = useState("");

  const currentLanguage = LANGUAGES.find((lang) => lang.code === locale);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [recommendationsResponse, userInfoResponse] = await Promise.all([
        getDailyRecommendationsQuery(),
        getUserInfoQuery(),
      ]);

      if (recommendationsResponse?.data?.getDailyRecommendations) {
        const recommendations =
          recommendationsResponse.data.getDailyRecommendations;
        setDailyRecommendations(recommendations);
        setCaloriesGoal(recommendations.calories?.toString() || "");
        setCarbsGoal(recommendations.carbs?.toString() || "");
        setFatsGoal(recommendations.fats?.toString() || "");
        setProteinGoal(recommendations.protein?.toString() || "");
      }

      if (userInfoResponse?.data?.getUserInfo) {
        const info = userInfoResponse.data.getUserInfo;
        console.log("getUserInfo", info);
        setUserInfo(info);
        setCurrentWeight(info.weightInKg?.toString() || "");
        setWeightGoal(info.goalWeightInKg?.toString() || "");
      }
    } catch (error) {
      console.error("Error loading data:", error);
      Alert.alert(t("error"), t("failedToLoadSettingsData"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleLanguageChange = async (langCode: string) => {
    await setLocale(langCode);
    setShowLanguagePicker(false);
  };

  const handleRequestFeature = () => {
    setShowRequestFeatureModal(true);
  };

  const handleContactSupport = () => {
    const url = process.env.EXPO_PUBLIC_SUPPORT_URL;
    if (url) Linking.openURL(url);
  };

  const handleTerms = () => {
    const url = process.env.EXPO_PUBLIC_TERMS_URL;
    if (url) Linking.openURL(url);
  };

  const handlePrivacy = () => {
    const url = process.env.EXPO_PUBLIC_PRIVACY_URL;
    if (url) Linking.openURL(url);
  };

  const handleSaveDailyGoal = async (field: string, value: string) => {
    try {
      const numValue = parseFloat(value);
      if (isNaN(numValue)) {
        Alert.alert(t("error"), t("pleaseEnterValidNumber"));
        return;
      }

      const input: any = {
        [field]: numValue,
      };

      const response = await changeDailyRecommendationsMutation({ input });

      if (response?.data?.changeDailyRecommendations) {
        Alert.alert(t("success"), t("dailyGoalUpdatedSuccessfully"));
        loadData();
      }
    } catch (error) {
      console.error("Error updating daily goal:", error);
      Alert.alert(t("error"), t("failedToUpdateDailyGoal"));
    }
  };

  const handleSaveUserInfo = async (
    field: string,
    value:
      | string
      | number
      | GenderEnum
      | GoalEnum
      | SpecificDietEnum
      | HowManyWorkoutsEnum
  ) => {
    try {
      const input: any = {};
      const previousWeight =
        field === "currentWeight" ? userInfo?.weightInKg : undefined;

      if (field === "currentWeight") {
        const numValue = parseFloat(value as string);
        if (isNaN(numValue)) {
          Alert.alert(t("error"), t("pleaseEnterValidNumber"));
          return;
        }
        input.weightInKg = numValue;
      } else if (field === "weightGoal") {
        const numValue = parseFloat(value as string);
        if (isNaN(numValue)) {
          Alert.alert(t("error"), t("pleaseEnterValidNumber"));
          return;
        }
        input.goalWeightInKg = numValue;
      } else if (field === "gender") {
        input.gender = value as GenderEnum;
      } else if (field === "goal") {
        input.goal = value as GoalEnum;
      } else if (field === "diet") {
        input.specificDiet = value as SpecificDietEnum;
      } else if (field === "activity") {
        input.howManyWorkouts = value as HowManyWorkoutsEnum;
      } else if (field === "height") {
        const numValue =
          typeof value === "number" ? value : parseFloat(value as string);
        if (isNaN(numValue)) {
          Alert.alert(t("error"), t("pleaseEnterValidNumber"));
          return;
        }
        input.heightInCm = numValue;
      }

      const response = await changeUserInfoMutation({ input });

      if (response?.data?.changeUserInfo) {
        if (field === "currentWeight") {
          const newWeight = input.weightInKg as number;
          if (
            previousWeight != null &&
            Number(previousWeight) !== newWeight
          ) {
            await fetchCaloriesAndOpenModal({
              currentWeight: newWeight,
              previousWeight,
            });
          } else {
            Alert.alert(t("success"), t("informationUpdatedSuccessfully"));
          }
        } else {
          Alert.alert(t("success"), t("informationUpdatedSuccessfully"));
        }
        loadData();
      }
    } catch (error) {
      console.error("Error updating user info:", error);
      Alert.alert(t("error"), t("failedToUpdateInformation"));
    }
  };

  const handleLogout = () => {
    Alert.alert(t("logOut"), t("areYouSureLogOut"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("logOut"),
        style: "destructive",
        onPress: async () => {
          try {
            await logout();
            router.replace("/get-started");
          } catch (error) {
            console.error("Error during logout:", error);
            Alert.alert(t("error"), t("failedToLogOut"));
          }
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(t("deleteAccount"), t("areYouSureDeleteAccount"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("deleteAccount"),
        style: "destructive",
        onPress: async () => {
          try {
            const response = await deleteAccountMutation();
            if (response?.data?.deleteAccount) {
              await logout();
              router.replace("/get-started");
              Alert.alert(t("success"), t("accountDeleted"));
            }
          } catch (error) {
            console.error("Error deleting account:", error);
            Alert.alert(t("error"), t("failedToDeleteAccount"));
          }
        },
      },
    ]);
  };

  const getGenderLabel = (gender?: GenderEnum) => {
    if (!gender) return t("notSet");
    switch (gender) {
      case GenderEnum.MALE:
        return t("male");
      case GenderEnum.FEMALE:
        return t("female");
      case GenderEnum.OTHER:
        return t("other");
      default:
        return t("notSet");
    }
  };

  const getGoalLabel = (goal?: GoalEnum) => {
    if (!goal) return t("notSet");
    switch (goal) {
      case GoalEnum.LOSE_WEIGHT:
        return t("loseWeight");
      case GoalEnum.GAIN_WEIGHT:
        return t("gainWeight");
      case GoalEnum.MAINTAIN_WEIGHT:
        return t("maintain");
      default:
        return t("notSet");
    }
  };

  const getDietLabel = (diet?: SpecificDietEnum) => {
    if (!diet) return t("notSet");
    switch (diet) {
      case SpecificDietEnum.CLASSIC:
        return t("classic");
      case SpecificDietEnum.PESCETARIAN:
        return t("pescatarian");
      case SpecificDietEnum.VEGETARIAN:
        return t("vegetarian");
      case SpecificDietEnum.VEGAN:
        return t("vegan");
      case SpecificDietEnum.KETO:
        return t("keto");
      case SpecificDietEnum.LOW_CARB:
        return t("lowCarb");
      case SpecificDietEnum.MEDITERRANEAN:
        return t("mediterranean");
      default:
        return t("notSet");
    }
  };

  const getActivityLabel = (activity?: HowManyWorkoutsEnum) => {
    if (!activity) return t("notSet");
    switch (activity) {
      case HowManyWorkoutsEnum.ZERO_TWO:
        return t("workoutsNowAndThen");
      case HowManyWorkoutsEnum.THREE_FIVE:
        return t("fewWorkoutsPerWeek");
      case HowManyWorkoutsEnum.SIX_PLUS:
        return t("dedicatedAthlete");
      default:
        return t("notSet");
    }
  };

  const getGenderItems = (): PickerItem<GenderEnum>[] => [
    { value: GenderEnum.MALE, label: t("male") },
    { value: GenderEnum.FEMALE, label: t("female") },
    { value: GenderEnum.OTHER, label: t("other") },
  ];

  const getGoalItems = (): PickerItem<GoalEnum>[] => [
    { value: GoalEnum.LOSE_WEIGHT, label: t("loseWeight") },
    { value: GoalEnum.GAIN_WEIGHT, label: t("gainWeight") },
    { value: GoalEnum.MAINTAIN_WEIGHT, label: t("maintain") },
  ];

  const getDietItems = (): PickerItem<SpecificDietEnum>[] => [
    { value: SpecificDietEnum.CLASSIC, label: t("classic"), icon: "protein" },
    {
      value: SpecificDietEnum.PESCETARIAN,
      label: t("pescatarian"),
      icon: "fish",
    },
    {
      value: SpecificDietEnum.VEGETARIAN,
      label: t("vegetarian"),
      icon: "apple",
    },
    { value: SpecificDietEnum.VEGAN, label: t("vegan"), icon: "leaf" },
    { value: SpecificDietEnum.KETO, label: t("keto"), icon: "drop" },
    { value: SpecificDietEnum.LOW_CARB, label: t("lowCarb"), icon: "carbs" },
    {
      value: SpecificDietEnum.MEDITERRANEAN,
      label: t("mediterranean"),
      icon: "olive",
    },
  ];

  const getActivityItems = (): PickerItem<HowManyWorkoutsEnum>[] => [
    {
      value: HowManyWorkoutsEnum.ZERO_TWO,
      label: t("workoutsNowAndThen"),
      customIcon: renderWorkoutIcon(1),
    },
    {
      value: HowManyWorkoutsEnum.THREE_FIVE,
      label: t("fewWorkoutsPerWeek"),
      customIcon: renderWorkoutIcon(3),
    },
    {
      value: HowManyWorkoutsEnum.SIX_PLUS,
      label: t("dedicatedAthlete"),
      customIcon: renderWorkoutIcon(6),
    },
  ];

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>{t("loadingSettings")}</Text>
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
            <Text style={styles.title}>{t("settings")}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("applicationSettings")}</Text>
            <SettingItemWithIcon
              icon={GlassWater}
              iconColor={"#3A5BBF"}
              label={t("waterTracker")}
              onPress={() => {
                setWaterTrackerModal(true);
              }}
            />
            <SettingItemWithIcon
              icon={Globe}
              label={t("language")}
              value={currentLanguage?.label}
              iconColor={Colors.text}
              onPress={() => setShowLanguagePicker(true)}
              isLast
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("personalInformation")}</Text>

            <SettingItem
              label={t("gender")}
              value={getGenderLabel(userInfo?.gender)}
              onPress={() => setShowGenderPicker(true)}
            />
            <SettingItem
              label={t("height")}
              value={
                userInfo?.heightInCm ? `${userInfo.heightInCm} cm` : t("notSet")
              }
              onPress={() => setShowHeightPicker(true)}
            />
            <SettingItem
              label={t("currentWeight")}
              value={
                currentWeight ? `${currentWeight} ${t("kg")}` : t("notSet")
              }
              onPress={() => setShowCurrentWeightModal(true)}
            />
            <SettingItem
              label={t("weightGoal")}
              value={weightGoal ? `${weightGoal} ${t("kg")}` : t("notSet")}
              onPress={() => setShowWeightGoalModal(true)}
              isLast
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("goalSettings")}</Text>

            <SettingItem
              label={t("settingsGoal")}
              value={getGoalLabel(userInfo?.goal)}
              onPress={() => setShowGoalPicker(true)}
            />
            <SettingItem
              label={t("settingsDiet")}
              value={getDietLabel(userInfo?.specificDiet)}
              onPress={() => setShowDietPicker(true)}
            />
            <SettingItem
              label={t("settingsActivityLevel")}
              value={getActivityLabel(userInfo?.howManyWorkouts)}
              onPress={() => setShowActivityPicker(true)}
              isLast
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("settingsDailyGoal")}</Text>

            <SettingItem
              icon="calories"
              label={t("caloriesGoal")}
              iconColor={Colors.primary}
              value={
                caloriesGoal ? `${caloriesGoal} ${t("kcal")}` : t("notSet")
              }
              onPress={() => setShowCaloriesModal(true)}
            />
            <SettingItem
              icon="protein"
              label={t("proteinGoal")}
              iconColor={Colors.protein}
              value={proteinGoal ? `${proteinGoal} ${t("g")}` : t("notSet")}
              onPress={() => setShowProteinModal(true)}
            />
            <SettingItem
              icon="carbs"
              label={t("carbsGoal")}
              iconColor={Colors.carbs}
              value={carbsGoal ? `${carbsGoal} ${t("g")}` : t("notSet")}
              onPress={() => setShowCarbsModal(true)}
            />
            <SettingItem
              icon="fats"
              label={t("fatsGoal")}
              iconColor={Colors.fats}
              value={fatsGoal ? `${fatsGoal} ${t("g")}` : t("notSet")}
              onPress={() => setShowFatsModal(true)}
              isLast
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t("settingsOther")}</Text>

            <SettingItemWithIcon
              icon={Request}
              label={t("requestFeature")}
              onPress={handleRequestFeature}
            />
            <SettingItemWithIcon
              icon={Mail}
              label={t("contactSupport")}
              onPress={handleContactSupport}
            />
            <SettingItemWithIcon
              icon={FileText}
              label={t("termsAndConditions")}
              onPress={handleTerms}
            />
            <SettingItemWithIcon
              icon={Shield}
              label={t("privacyPolicy")}
              iconColor={Colors.text}
              onPress={handlePrivacy}
              isLast
            />
          </View>

          <View style={styles.section}>
            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.logoutButton,
                pressed && styles.actionButtonPressed,
                shadowBoxStyle()
              ]}
              onPress={handleLogout}
            >
              <LogOut size={20} color={Colors.protein} />
              <Text
                style={[styles.actionButtonText, { color: Colors.protein }]}
              >
                {t("logOut")}
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.actionButton,
                styles.deleteButton,
                pressed && styles.actionButtonPressed,
                shadowBoxStyle()
              ]}
              onPress={handleDeleteAccount}
            >
              <Trash2 size={20} color={Colors.protein} />
              <Text
                style={[styles.actionButtonText, { color: Colors.protein }]}
              >
                {t("deleteAccount")}
              </Text>
            </Pressable>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>

        <LanguagePickerModal
          visible={showLanguagePicker}
          selectedLanguage={locale}
          onClose={() => setShowLanguagePicker(false)}
          onSelectLanguage={handleLanguageChange}
        />

        <InfoPickerModal
          visible={showGenderPicker}
          selectedItem={userInfo?.gender}
          items={getGenderItems()}
          title={t("chooseYourGender")}
          onClose={() => setShowGenderPicker(false)}
          onSelectItem={(item) => {
            handleSaveUserInfo("gender", item);
          }}
        />

        <HeightPickerModal
          visible={showHeightPicker}
          initialHeightCm={userInfo?.heightInCm || 170}
          onClose={() => setShowHeightPicker(false)}
          onHeightSelect={async (heightCm) => {
            await handleSaveUserInfo("height", heightCm);
          }}
        />

        <InfoPickerModal
          visible={showGoalPicker}
          selectedItem={userInfo?.goal}
          items={getGoalItems()}
          title={t("whatIsYourGoal")}
          onClose={() => setShowGoalPicker(false)}
          onSelectItem={(item) => {
            handleSaveUserInfo("goal", item);
          }}
        />

        <InfoPickerModal
          visible={showDietPicker}
          selectedItem={userInfo?.specificDiet}
          items={getDietItems()}
          title={t("doYouFollowSpecificDiet")}
          onClose={() => setShowDietPicker(false)}
          onSelectItem={(item) => {
            handleSaveUserInfo("diet", item);
          }}
        />

        <InfoPickerModal
          visible={showActivityPicker}
          selectedItem={userInfo?.howManyWorkouts}
          items={getActivityItems()}
          title={t("howManyWorkouts")}
          onClose={() => setShowActivityPicker(false)}
          onSelectItem={(item) => {
            handleSaveUserInfo("activity", item);
          }}
        />

        <InputModal
          visible={showWeightGoalModal}
          title={t("weightGoal")}
          value={weightGoal}
          onChangeText={setWeightGoal}
          onClose={() => setShowWeightGoalModal(false)}
          onSave={() => {
            handleSaveUserInfo("weightGoal", weightGoal);
            setShowWeightGoalModal(false);
          }}
          onReset={() => {
            setWeightGoal(userInfo?.goalWeightInKg?.toString() || "");
            setShowWeightGoalModal(false);
          }}
          unit={t("kg")}
        />

        <InputModal
          visible={showCurrentWeightModal}
          title={t("currentWeight")}
          value={currentWeight}
          onChangeText={setCurrentWeight}
          onClose={() => setShowCurrentWeightModal(false)}
          onSave={async () => {
            await handleSaveUserInfo("currentWeight", currentWeight);
            setShowCurrentWeightModal(false);
          }}
          onReset={() => {
            setCurrentWeight(userInfo?.weightInKg?.toString() || "");
            setShowCurrentWeightModal(false);
          }}
          unit={t("kg")}
        />

        <InputModal
          visible={showCaloriesModal}
          title={t("caloriesGoal")}
          value={caloriesGoal}
          onChangeText={setCaloriesGoal}
          onClose={() => setShowCaloriesModal(false)}
          onSave={() => {
            handleSaveDailyGoal("calories", caloriesGoal);
            setShowCaloriesModal(false);
          }}
          onReset={() => {
            setCaloriesGoal(dailyRecommendations?.calories?.toString() || "");
            setShowCaloriesModal(false);
          }}
          unit={t("kcal")}
        />

        <InputModal
          visible={showCarbsModal}
          title={t("carbsGoal")}
          value={carbsGoal}
          onChangeText={setCarbsGoal}
          onClose={() => setShowCarbsModal(false)}
          onSave={() => {
            handleSaveDailyGoal("carbs", carbsGoal);
            setShowCarbsModal(false);
          }}
          onReset={() => {
            setCarbsGoal(dailyRecommendations?.carbs?.toString() || "");
            setShowCarbsModal(false);
          }}
          unit={t("g")}
        />

        <InputModal
          visible={showFatsModal}
          title={t("fatsGoal")}
          value={fatsGoal}
          onChangeText={setFatsGoal}
          onClose={() => setShowFatsModal(false)}
          onSave={() => {
            handleSaveDailyGoal("fats", fatsGoal);
            setShowFatsModal(false);
          }}
          onReset={() => {
            setFatsGoal(dailyRecommendations?.fats?.toString() || "");
            setShowFatsModal(false);
          }}
          unit={t("g")}
        />

        <InputModal
          visible={showProteinModal}
          title={t("proteinGoal")}
          value={proteinGoal}
          onChangeText={setProteinGoal}
          onClose={() => setShowProteinModal(false)}
          onSave={() => {
            handleSaveDailyGoal("protein", proteinGoal);
            setShowProteinModal(false);
          }}
          onReset={() => {
            setProteinGoal(dailyRecommendations?.protein?.toString() || "");
            setShowProteinModal(false);
          }}
          unit={t("g")}
        />

        <WaterTrackerModal
          visible={showWaterTrackerModal}
          onClose={() => {
            setWaterTrackerModal(false);
          }}
        />
        <RequestFeatureModal
          visible={showRequestFeatureModal}
          onClose={() => setShowRequestFeatureModal(false)}
        />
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
    paddingBottom: 45,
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
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 16,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.white,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: Colors.darkGray,
  },
  infoBox: {
    backgroundColor: Colors.lightGray,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  infoBoxTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
  },
  infoBoxText: {
    fontSize: 13,
    color: Colors.text,
    lineHeight: 18,
    marginBottom: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  actionButtonPressed: {
    opacity: 0.7,
  },
  logoutButton: {
    borderWidth: 1,
    borderColor: Colors.protein,
  },
  deleteButton: {
    borderWidth: 1,
    borderColor: Colors.protein,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: "600",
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

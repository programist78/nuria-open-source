import { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  Date: { input: any; output: any; }
  DateTime: { input: any; output: any; }
};

export enum Accomplishment {
  BoostEnergyAndMood = 'BOOST_ENERGY_AND_MOOD',
  EatAndLiveHealthier = 'EAT_AND_LIVE_HEALTHIER',
  FeelBetterAboutBody = 'FEEL_BETTER_ABOUT_BODY',
  StayMotivatedAndConsistent = 'STAY_MOTIVATED_AND_CONSISTENT'
}

export type AddBarcodedFoodReviewInput = {
  barcodedFoodId: Scalars['ID']['input'];
  review: ReviewInput;
};

export type AddScannedFoodReviewInput = {
  review: ReviewInput;
  scannedFoodId: Scalars['ID']['input'];
};

export type AddWeightUpdateInput = {
  weightKg: Scalars['Float']['input'];
};

export type Affiliate = {
  balance: Scalars['Float']['output'];
  conversions?: Maybe<Array<AffiliateConversion>>;
  email: Scalars['String']['output'];
  firstName: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  lastName: Scalars['String']['output'];
  passwordHash: Scalars['String']['output'];
  referralCode: Scalars['String']['output'];
  referralUserIds?: Maybe<Array<Scalars['ID']['output']>>;
  totalEarnings: Scalars['Float']['output'];
};

export type AffiliateAuthResponse = {
  affiliate?: Maybe<AffiliateDto>;
  token?: Maybe<Scalars['String']['output']>;
};

export type AffiliateConversion = {
  firstConversionDate: Scalars['String']['output'];
  userId: Scalars['ID']['output'];
};

export type AffiliateDto = {
  balance: Scalars['Float']['output'];
  conversions?: Maybe<Array<AffiliateConversion>>;
  email: Scalars['String']['output'];
  firstName: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  lastName: Scalars['String']['output'];
  referralCode: Scalars['String']['output'];
  referralUserIds?: Maybe<Array<Scalars['ID']['output']>>;
  totalEarnings: Scalars['Float']['output'];
};

export type AffiliateStats = {
  activeConversions: Scalars['Int']['output'];
  affiliateId: Scalars['ID']['output'];
  balance: Scalars['Float']['output'];
  conversions: Array<ConversionStatus>;
  email: Scalars['String']['output'];
  expiredConversions: Scalars['Int']['output'];
  referralCode: Scalars['String']['output'];
  totalConversions: Scalars['Int']['output'];
  totalEarnings: Scalars['Float']['output'];
  totalReferrals: Scalars['Int']['output'];
};

export enum AuthMethod {
  Apple = 'APPLE',
  Google = 'GOOGLE'
}

export type AuthResponse = {
  isOnboardingCompleted: Scalars['Boolean']['output'];
  token?: Maybe<Scalars['String']['output']>;
  user?: Maybe<UserDto>;
};

export type AuthThrowThirdPartyInput = {
  appleIdToken?: InputMaybe<Scalars['String']['input']>;
  authMethod: AuthMethod;
  googleIdToken?: InputMaybe<Scalars['String']['input']>;
};

export type BarcodedFood = {
  barcode?: Maybe<Scalars['String']['output']>;
  calories?: Maybe<Scalars['Float']['output']>;
  carbsG?: Maybe<Scalars['Float']['output']>;
  createdAt: Scalars['Date']['output'];
  fatsG?: Maybe<Scalars['Float']['output']>;
  fiberG?: Maybe<Scalars['Float']['output']>;
  grams?: Maybe<Scalars['Float']['output']>;
  healthScore?: Maybe<Scalars['Float']['output']>;
  id: Scalars['ID']['output'];
  imageUrl: Scalars['String']['output'];
  ingredients?: Maybe<Array<Ingredient>>;
  proteinG?: Maybe<Scalars['Float']['output']>;
  review?: Maybe<Review>;
  scanningError?: Maybe<Scalars['String']['output']>;
  sodiumMg?: Maybe<Scalars['Float']['output']>;
  status: ScanningStatus;
  sugarG?: Maybe<Scalars['Float']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['Date']['output'];
  userComment?: Maybe<Scalars['String']['output']>;
  userId: Scalars['ID']['output'];
};

export type ChangeAffiliateCodeInput = {
  referralCode: Scalars['String']['input'];
};

export type ChangeBarcodedFoodInput = {
  barcodedFoodId: Scalars['ID']['input'];
  calories?: InputMaybe<Scalars['Float']['input']>;
  carbsG?: InputMaybe<Scalars['Float']['input']>;
  fatsG?: InputMaybe<Scalars['Float']['input']>;
  fiberG?: InputMaybe<Scalars['Float']['input']>;
  grams?: InputMaybe<Scalars['Float']['input']>;
  healthScore?: InputMaybe<Scalars['Float']['input']>;
  imageUrl?: InputMaybe<Scalars['String']['input']>;
  ingredients?: InputMaybe<Array<IngredientInput>>;
  proteinG?: InputMaybe<Scalars['Float']['input']>;
  sodiumMg?: InputMaybe<Scalars['Float']['input']>;
  sugarG?: InputMaybe<Scalars['Float']['input']>;
  title?: InputMaybe<Scalars['String']['input']>;
};

export type ChangeDailyNotificationsInput = {
  isActive: Scalars['Boolean']['input'];
  notificationWithTime?: InputMaybe<Array<InputMaybe<NotificationWithTimeInput>>>;
};

export type ChangeDailyRecommendationsInput = {
  calories?: InputMaybe<Scalars['Float']['input']>;
  carbs?: InputMaybe<Scalars['Float']['input']>;
  fats?: InputMaybe<Scalars['Float']['input']>;
  fiber?: InputMaybe<Scalars['Float']['input']>;
  healthScore?: InputMaybe<Scalars['Float']['input']>;
  protein?: InputMaybe<Scalars['Float']['input']>;
  sodium?: InputMaybe<Scalars['Float']['input']>;
  sugar?: InputMaybe<Scalars['Float']['input']>;
};

export type ChangeNotificationInput = {
  expirationTime?: InputMaybe<Scalars['Date']['input']>;
  isActive?: InputMaybe<Scalars['Boolean']['input']>;
  lastRequestedAt?: InputMaybe<Scalars['Date']['input']>;
  token?: InputMaybe<Scalars['String']['input']>;
};

export type ChangeOnboardingCompletionInput = {
  step: Scalars['Int']['input'];
  uniqueId: Scalars['String']['input'];
};

export type ChangeRegisteredActivityInput = {
  calories?: InputMaybe<Scalars['Float']['input']>;
  durationMin?: InputMaybe<Scalars['Float']['input']>;
  intensityLevel?: InputMaybe<RegisteredIntensityLevel>;
  registeredActivityId: Scalars['ID']['input'];
  type?: InputMaybe<RegisteredActivityType>;
};

export type ChangeScannedFoodInput = {
  calories?: InputMaybe<Scalars['Float']['input']>;
  carbsG?: InputMaybe<Scalars['Float']['input']>;
  fatsG?: InputMaybe<Scalars['Float']['input']>;
  fiberG?: InputMaybe<Scalars['Float']['input']>;
  foodDescription?: InputMaybe<Scalars['String']['input']>;
  grams?: InputMaybe<Scalars['Float']['input']>;
  healthScore?: InputMaybe<Scalars['Float']['input']>;
  imageUrl?: InputMaybe<Scalars['String']['input']>;
  ingredients?: InputMaybe<Array<IngredientInput>>;
  portions?: InputMaybe<Scalars['Float']['input']>;
  proteinG?: InputMaybe<Scalars['Float']['input']>;
  scannedFoodId: Scalars['ID']['input'];
  sodiumMg?: InputMaybe<Scalars['Float']['input']>;
  sugarG?: InputMaybe<Scalars['Float']['input']>;
  title?: InputMaybe<Scalars['String']['input']>;
};

export type ChangeUserInfoInput = {
  accomplishment?: InputMaybe<Accomplishment>;
  bornDate?: InputMaybe<Scalars['Date']['input']>;
  gender?: InputMaybe<Gender>;
  goal?: InputMaybe<Goal>;
  goalWeightInKg?: InputMaybe<Scalars['Float']['input']>;
  heightInCm?: InputMaybe<Scalars['Float']['input']>;
  howManyWorkouts?: InputMaybe<HowManyWorkouts>;
  referralCode?: InputMaybe<Scalars['String']['input']>;
  specificDiet?: InputMaybe<SpecificDiet>;
  speedPerWeek?: InputMaybe<Scalars['Float']['input']>;
  stoppingYou?: InputMaybe<StoppingYou>;
  unitSystem?: InputMaybe<UnitSystem>;
  voiceModeLang?: InputMaybe<Scalars['String']['input']>;
  weightInKg?: InputMaybe<Scalars['Float']['input']>;
  whereDidYouHearAboutUs?: InputMaybe<WhereDidYouHearAboutUs>;
};

export type ChangeUserInput = {
  authMethod?: InputMaybe<AuthMethod>;
  isScanningInstructionsShown?: InputMaybe<Scalars['Boolean']['input']>;
  lastReviewRequestedAt?: InputMaybe<Scalars['Date']['input']>;
};

export type ChangeWaterTrackerRecordInput = {
  recordedMl: Scalars['Float']['input'];
  waterTrackerRecordId: Scalars['ID']['input'];
};

export type ChangeWaterTrackerSettingsInput = {
  isWaterTrackerEnabled?: InputMaybe<Scalars['Boolean']['input']>;
  stepMl?: InputMaybe<Scalars['Float']['input']>;
  unitType?: InputMaybe<UnitType>;
};

export type ChatMessage = {
  chatId: Scalars['ID']['output'];
  createdAt: Scalars['Date']['output'];
  feature?: Maybe<ChatMessageFeature>;
  fileUrl?: Maybe<Scalars['String']['output']>;
  from: ChatMessageFrom;
  id: Scalars['ID']['output'];
  imageUrls?: Maybe<Array<Scalars['String']['output']>>;
  sources?: Maybe<Array<Source>>;
  text?: Maybe<Scalars['String']['output']>;
  userId: Scalars['ID']['output'];
};

export enum ChatMessageFeature {
  ChooseBestProducts = 'CHOOSE_BEST_PRODUCTS',
  CreateMealPlan = 'CREATE_MEAL_PLAN',
  CreateRecipe = 'CREATE_RECIPE',
  GetMealIdeas = 'GET_MEAL_IDEAS',
  GetResources = 'GET_RESOURCES',
  PickDinner = 'PICK_DINNER',
  ScanFoodToxicity = 'SCAN_FOOD_TOXICITY'
}

export enum ChatMessageFrom {
  Coach = 'COACH',
  User = 'USER'
}

export type CoachChat = {
  createdAt: Scalars['Date']['output'];
  id: Scalars['ID']['output'];
  title: Scalars['String']['output'];
  userId: Scalars['ID']['output'];
};

export type ConversionStatus = {
  daysRemaining: Scalars['Int']['output'];
  daysSinceFirstConversion: Scalars['Int']['output'];
  firstConversionDate: Scalars['String']['output'];
  isActive: Scalars['Boolean']['output'];
  userId: Scalars['ID']['output'];
};

export type CreateChatMessageInput = {
  chatId?: InputMaybe<Scalars['ID']['input']>;
  createdAt: Scalars['String']['input'];
  feature?: InputMaybe<ChatMessageFeature>;
  fileUrl?: InputMaybe<Scalars['String']['input']>;
  imageUrls?: InputMaybe<Array<Scalars['String']['input']>>;
  language: Scalars['String']['input'];
  text?: InputMaybe<Scalars['String']['input']>;
};

export type CreateRegisteredActivityInput = {
  calories: Scalars['Float']['input'];
  createdAt: Scalars['Date']['input'];
  durationMin: Scalars['Float']['input'];
  intensityLevel: RegisteredIntensityLevel;
  type: RegisteredActivityType;
};

export type DailyLimitations = {
  id: Scalars['ID']['output'];
  usedChatMessage: Scalars['Int']['output'];
  usedFixScanner: Scalars['Int']['output'];
  usedScanner: Scalars['Int']['output'];
  usedUploadImage: Scalars['Int']['output'];
  userId: Scalars['ID']['output'];
};

export type DailyNormAndLeft = {
  dailyNorm: Scalars['Float']['output'];
  left: Scalars['Float']['output'];
};

export type DailyNotifications = {
  isActive: Scalars['Boolean']['output'];
  notificationWithTime?: Maybe<Array<Maybe<NotificationWithTime>>>;
};

export type DailyRecommendations = {
  calories: Scalars['Float']['output'];
  carbs: Scalars['Float']['output'];
  fats: Scalars['Float']['output'];
  fiber: Scalars['Float']['output'];
  healthScore: Scalars['Float']['output'];
  id: Scalars['ID']['output'];
  protein: Scalars['Float']['output'];
  sodium: Scalars['Float']['output'];
  sugar: Scalars['Float']['output'];
  userId: Scalars['ID']['output'];
};

export type DailyRecommendationsDto = {
  calories: Scalars['Float']['output'];
  carbs: Scalars['Float']['output'];
  fats: Scalars['Float']['output'];
  fiber: Scalars['Float']['output'];
  healthScore: Scalars['Float']['output'];
  protein: Scalars['Float']['output'];
  sodium: Scalars['Float']['output'];
  sugar: Scalars['Float']['output'];
};

export type DayStatistic = {
  calories: Scalars['Float']['output'];
  carbs: Scalars['Float']['output'];
  date: Scalars['Date']['output'];
  fats: Scalars['Float']['output'];
  protein: Scalars['Float']['output'];
};

export enum Environment {
  Production = 'PRODUCTION',
  Sandbox = 'SANDBOX'
}

export enum FirstUsedFeature {
  CaloriesTracking = 'CALORIES_TRACKING',
  FoodHelper = 'FOOD_HELPER'
}

export type FirstUsedFeatureInfo = {
  date: Scalars['Date']['output'];
  feature: FirstUsedFeature;
};

export enum Gender {
  Female = 'FEMALE',
  Male = 'MALE',
  Other = 'OTHER'
}

export type GetAppropriateDailyRecommendationsInput = {
  bornDate: Scalars['Date']['input'];
  gender: Gender;
  goal: Goal;
  goalWeightInKg?: InputMaybe<Scalars['Float']['input']>;
  heightInCm: Scalars['Float']['input'];
  howManyWorkouts: HowManyWorkouts;
  specificDiet: SpecificDiet;
  speedPerWeek?: InputMaybe<Scalars['Float']['input']>;
  weightInKg: Scalars['Float']['input'];
};

export type GetChatMessagesInput = {
  chatId: Scalars['ID']['input'];
  limit: Scalars['Int']['input'];
  offset: Scalars['Int']['input'];
};

export type GetChatMessagesResponse = {
  hasMore: Scalars['Boolean']['output'];
  messages: Array<ChatMessage>;
  nextOffset?: Maybe<Scalars['Int']['output']>;
};

export type GetCoachChatsResponse = {
  chats: Array<CoachChat>;
  hasMore: Scalars['Boolean']['output'];
  nextOffset?: Maybe<Scalars['Int']['output']>;
};

export type GetHomeStatisticByDayInput = {
  dateDay: Scalars['Date']['input'];
  offsetMin: Scalars['Float']['input'];
};

export type GetHomeStatisticByDayResponse = {
  barcodedFoods: Array<BarcodedFood>;
  calories: DailyNormAndLeft;
  carbs: DailyNormAndLeft;
  fats: DailyNormAndLeft;
  fiber: DailyNormAndLeft;
  healthScore: Scalars['Float']['output'];
  protein: DailyNormAndLeft;
  registeredActivities: Array<RegisteredActivity>;
  scannedFoods: Array<ScannedFood>;
  sodium: DailyNormAndLeft;
  sugar: DailyNormAndLeft;
};

export type GetNewCaloriesRecommendationsInput = {
  currentWeight: Scalars['Float']['input'];
  previousWeight: Scalars['Float']['input'];
};

export type GetOneCoachChatInput = {
  id: Scalars['ID']['input'];
};

export type GetStatisticsByDateRangeInput = {
  endDate: Scalars['Date']['input'];
  offsetMin: Scalars['Float']['input'];
  startDate: Scalars['Date']['input'];
};

export type GetStatisticsByDateRangeResponse = {
  calories: DailyNormAndLeft;
  days: Array<DayStatistic>;
};

export type GetTodayWaterTrackerRecordInput = {
  offsetMin: Scalars['Float']['input'];
};

export enum Goal {
  GainWeight = 'GAIN_WEIGHT',
  LoseWeight = 'LOSE_WEIGHT',
  MaintainWeight = 'MAINTAIN_WEIGHT'
}

export enum HowManyWorkouts {
  SixPlus = 'SIX_PLUS',
  ThreeFive = 'THREE_FIVE',
  ZeroTwo = 'ZERO_TWO'
}

export type Ingredient = {
  calories: Scalars['Float']['output'];
  portion: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

export type IngredientInput = {
  calories: Scalars['Float']['input'];
  portion: Scalars['String']['input'];
  title: Scalars['String']['input'];
};

export type LastNotificationsSentAt = {
  consistencyTip?: Maybe<Scalars['Date']['output']>;
  firstScanReminder?: Maybe<Scalars['Date']['output']>;
  gentleNudge?: Maybe<Scalars['Date']['output']>;
  goalReminder?: Maybe<Scalars['Date']['output']>;
  lastTouch?: Maybe<Scalars['Date']['output']>;
  logFoodReminder?: Maybe<Scalars['Date']['output']>;
  subscriptionDiscountReminder?: Maybe<Scalars['Date']['output']>;
  trialEndReminder?: Maybe<Scalars['Date']['output']>;
  updateWeightReminder?: Maybe<Scalars['Date']['output']>;
  weekComplete?: Maybe<Scalars['Date']['output']>;
  welcome?: Maybe<Scalars['Date']['output']>;
};

export type LoginAffiliateInput = {
  email: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

export type Mutation = {
  addBarcodedFoodReview: Scalars['Boolean']['output'];
  addScannedFoodReview: Scalars['Boolean']['output'];
  addWeightUpdate: Scalars['Boolean']['output'];
  authThrowThirdParty: AuthResponse;
  changeAffiliateCode: Scalars['Boolean']['output'];
  changeBarcodedFood: Scalars['Boolean']['output'];
  changeDailyNotifications: Scalars['Boolean']['output'];
  changeDailyRecommendations: Scalars['Boolean']['output'];
  changeNotification: Scalars['Boolean']['output'];
  changeOnboardingCompletion: OnboardingCompletion;
  changeRegisteredActivity: Scalars['Boolean']['output'];
  changeScannedFood: Scalars['Boolean']['output'];
  changeUser: Scalars['Boolean']['output'];
  changeUserInfo: Scalars['Boolean']['output'];
  changeWaterTrackerRecord: Scalars['Boolean']['output'];
  changeWaterTrackerSettings: Scalars['Boolean']['output'];
  checkAffiliateCode: Scalars['Boolean']['output'];
  createChatMessage: ChatMessage;
  createRegisteredActivity: RegisteredActivity;
  deleteAccount: Scalars['Boolean']['output'];
  deleteBarcodedFood: Scalars['Boolean']['output'];
  deleteRegisteredActivity: Scalars['Boolean']['output'];
  deleteScannedFood: Scalars['Boolean']['output'];
  loginAffiliate: AffiliateAuthResponse;
  registerAffiliate: AffiliateAuthResponse;
  saveDailyRecommendations: Scalars['Boolean']['output'];
  saveUserInfo: Scalars['Boolean']['output'];
  sendFeedback: Scalars['Boolean']['output'];
  sendFeedbackImprovements: Scalars['Boolean']['output'];
};


export type MutationAddBarcodedFoodReviewArgs = {
  input: AddBarcodedFoodReviewInput;
};


export type MutationAddScannedFoodReviewArgs = {
  input: AddScannedFoodReviewInput;
};


export type MutationAddWeightUpdateArgs = {
  input: AddWeightUpdateInput;
};


export type MutationAuthThrowThirdPartyArgs = {
  input: AuthThrowThirdPartyInput;
};


export type MutationChangeAffiliateCodeArgs = {
  input: ChangeAffiliateCodeInput;
};


export type MutationChangeBarcodedFoodArgs = {
  input: ChangeBarcodedFoodInput;
};


export type MutationChangeDailyNotificationsArgs = {
  input: ChangeDailyNotificationsInput;
};


export type MutationChangeDailyRecommendationsArgs = {
  input?: InputMaybe<ChangeDailyRecommendationsInput>;
};


export type MutationChangeNotificationArgs = {
  input: ChangeNotificationInput;
};


export type MutationChangeOnboardingCompletionArgs = {
  input: ChangeOnboardingCompletionInput;
};


export type MutationChangeRegisteredActivityArgs = {
  input: ChangeRegisteredActivityInput;
};


export type MutationChangeScannedFoodArgs = {
  input: ChangeScannedFoodInput;
};


export type MutationChangeUserArgs = {
  input: ChangeUserInput;
};


export type MutationChangeUserInfoArgs = {
  input: ChangeUserInfoInput;
};


export type MutationChangeWaterTrackerRecordArgs = {
  input: ChangeWaterTrackerRecordInput;
};


export type MutationChangeWaterTrackerSettingsArgs = {
  input: ChangeWaterTrackerSettingsInput;
};


export type MutationCheckAffiliateCodeArgs = {
  referralCode: Scalars['String']['input'];
};


export type MutationCreateChatMessageArgs = {
  input?: InputMaybe<CreateChatMessageInput>;
};


export type MutationCreateRegisteredActivityArgs = {
  input: CreateRegisteredActivityInput;
};


export type MutationDeleteBarcodedFoodArgs = {
  barcodedFoodId: Scalars['ID']['input'];
};


export type MutationDeleteRegisteredActivityArgs = {
  registeredActivityId: Scalars['ID']['input'];
};


export type MutationDeleteScannedFoodArgs = {
  scannedFoodId: Scalars['ID']['input'];
};


export type MutationLoginAffiliateArgs = {
  input: LoginAffiliateInput;
};


export type MutationRegisterAffiliateArgs = {
  input: RegisterAffiliateInput;
};


export type MutationSaveDailyRecommendationsArgs = {
  input?: InputMaybe<SaveDailyRecommendationsInput>;
};


export type MutationSaveUserInfoArgs = {
  input: SaveUserInfoInput;
};


export type MutationSendFeedbackArgs = {
  input: SendFeedbackInput;
};


export type MutationSendFeedbackImprovementsArgs = {
  input: SendFeedbackImprovementsInput;
};

export type NewCaloriesRecommendationsDto = {
  newCalories: Scalars['Int']['output'];
  previousCalories: Scalars['Float']['output'];
};

export type Notification = {
  dailyNotifications?: Maybe<DailyNotifications>;
  expirationTime?: Maybe<Scalars['Date']['output']>;
  id: Scalars['ID']['output'];
  isActive: Scalars['Boolean']['output'];
  lastNotificationsSentAt?: Maybe<LastNotificationsSentAt>;
  lastRequestedAt?: Maybe<Scalars['Date']['output']>;
  token?: Maybe<Scalars['String']['output']>;
  userId: Scalars['ID']['output'];
};

export enum NotificationType {
  BarcodeScanned = 'BARCODE_SCANNED',
  ConsistencyTip = 'CONSISTENCY_TIP',
  EatingBreakfast = 'EATING_BREAKFAST',
  EatingDinner = 'EATING_DINNER',
  EatingLunch = 'EATING_LUNCH',
  EatingSnack = 'EATING_SNACK',
  FirstScanReminder = 'FIRST_SCAN_REMINDER',
  FoodScanned = 'FOOD_SCANNED',
  GentleNudge = 'GENTLE_NUDGE',
  GoalReminder = 'GOAL_REMINDER',
  LastTouch = 'LAST_TOUCH',
  LogFoodReminder = 'LOG_FOOD_REMINDER',
  SubscriptionDiscount = 'SUBSCRIPTION_DISCOUNT',
  TrialEndReminder = 'TRIAL_END_REMINDER',
  UpdateWeightReminder = 'UPDATE_WEIGHT_REMINDER',
  WeekComplete = 'WEEK_COMPLETE',
  Welcome = 'WELCOME'
}

export type NotificationWithTime = {
  lastSentAt?: Maybe<Scalars['Date']['output']>;
  time: Scalars['Date']['output'];
  type: NotificationType;
};

export type NotificationWithTimeInput = {
  time: Scalars['Date']['input'];
  type: NotificationType;
};

export type OffsetLimitInput = {
  limit: Scalars['Int']['input'];
  offset: Scalars['Int']['input'];
};

export type OnboardingCompletion = {
  createdAt: Scalars['Date']['output'];
  id: Scalars['ID']['output'];
  step: Scalars['Int']['output'];
  uniqueId: Scalars['String']['output'];
  updatedAt: Scalars['Date']['output'];
};

export enum PeriodType {
  Intro = 'INTRO',
  Normal = 'NORMAL',
  Trial = 'TRIAL'
}

export type Query = {
  getAffiliateStats: AffiliateStats;
  getAppropriateDailyRecommendations: DailyRecommendationsDto;
  getBarcodedFood: BarcodedFood;
  getChatMessages: GetChatMessagesResponse;
  getCoachChats?: Maybe<GetCoachChatsResponse>;
  getDailyRecommendations: DailyRecommendations;
  getHomeStatisticByDay: GetHomeStatisticByDayResponse;
  getNewCaloriesRecommendations: NewCaloriesRecommendationsDto;
  getNotification?: Maybe<Notification>;
  getOnboardingCompletion: OnboardingCompletion;
  getOneCoachChat: CoachChat;
  getRegisteredActivity: RegisteredActivity;
  getScannedFood: ScannedFood;
  getStatisticsByDateRange: GetStatisticsByDateRangeResponse;
  getTodayWaterTrackerRecord: WaterTrackerRecord;
  getUserByToken: AuthResponse;
  getUserInfo: UserInfo;
  getWaterTrackerSettings: WaterTrackerSettings;
  getWeightDynamic?: Maybe<WeightDynamic>;
};


export type QueryGetAppropriateDailyRecommendationsArgs = {
  input?: InputMaybe<GetAppropriateDailyRecommendationsInput>;
};


export type QueryGetBarcodedFoodArgs = {
  barcodedFoodId: Scalars['ID']['input'];
};


export type QueryGetChatMessagesArgs = {
  input?: InputMaybe<GetChatMessagesInput>;
};


export type QueryGetCoachChatsArgs = {
  input?: InputMaybe<OffsetLimitInput>;
};


export type QueryGetHomeStatisticByDayArgs = {
  input: GetHomeStatisticByDayInput;
};


export type QueryGetNewCaloriesRecommendationsArgs = {
  input: GetNewCaloriesRecommendationsInput;
};


export type QueryGetOneCoachChatArgs = {
  input?: InputMaybe<GetOneCoachChatInput>;
};


export type QueryGetRegisteredActivityArgs = {
  registeredActivityId: Scalars['ID']['input'];
};


export type QueryGetScannedFoodArgs = {
  scannedFoodId: Scalars['ID']['input'];
};


export type QueryGetStatisticsByDateRangeArgs = {
  input: GetStatisticsByDateRangeInput;
};


export type QueryGetTodayWaterTrackerRecordArgs = {
  input: GetTodayWaterTrackerRecordInput;
};

export type RegisterAffiliateInput = {
  email: Scalars['String']['input'];
  firstName: Scalars['String']['input'];
  lastName: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

export type RegisteredActivity = {
  calories: Scalars['Float']['output'];
  createdAt: Scalars['Date']['output'];
  durationMin: Scalars['Float']['output'];
  id: Scalars['ID']['output'];
  intensityLevel: RegisteredIntensityLevel;
  type: RegisteredActivityType;
  updatedAt: Scalars['Date']['output'];
  userId: Scalars['ID']['output'];
};

export enum RegisteredActivityType {
  Badminton = 'BADMINTON',
  Basketball = 'BASKETBALL',
  Cycling = 'CYCLING',
  Dancing = 'DANCING',
  FootballSoccer = 'FOOTBALL_SOCCER',
  GymWorkout = 'GYM_WORKOUT',
  Hiking = 'HIKING',
  IndoorCycling = 'INDOOR_CYCLING',
  Pilates = 'PILATES',
  Running = 'RUNNING',
  Stretching = 'STRETCHING',
  Swimming = 'SWIMMING',
  Tennis = 'TENNIS',
  Volleyball = 'VOLLEYBALL',
  Walking = 'WALKING',
  Yoga = 'YOGA'
}

export enum RegisteredIntensityLevel {
  High = 'HIGH',
  Low = 'LOW',
  Moderate = 'MODERATE',
  VeryHigh = 'VERY_HIGH'
}

export type Review = {
  addedAt?: Maybe<Scalars['Date']['output']>;
  feedback?: Maybe<Scalars['String']['output']>;
  stars?: Maybe<Scalars['Int']['output']>;
};

export type ReviewInput = {
  feedback?: InputMaybe<Scalars['String']['input']>;
  stars: Scalars['Int']['input'];
};

export type SaveDailyRecommendationsInput = {
  calories: Scalars['Float']['input'];
  carbs: Scalars['Float']['input'];
  fats: Scalars['Float']['input'];
  fiber: Scalars['Float']['input'];
  healthScore: Scalars['Float']['input'];
  protein: Scalars['Float']['input'];
  sodium: Scalars['Float']['input'];
  sugar: Scalars['Float']['input'];
};

export type SaveUserInfoInput = {
  accomplishment: Accomplishment;
  bornDate: Scalars['Date']['input'];
  gender: Gender;
  goal: Goal;
  goalWeightInKg?: InputMaybe<Scalars['Float']['input']>;
  heightInCm: Scalars['Float']['input'];
  howManyWorkouts: HowManyWorkouts;
  referralCode?: InputMaybe<Scalars['String']['input']>;
  specificDiet: SpecificDiet;
  speedPerWeek?: InputMaybe<Scalars['Float']['input']>;
  stoppingYou: StoppingYou;
  unitSystem?: InputMaybe<UnitSystem>;
  voiceModeLang?: InputMaybe<Scalars['String']['input']>;
  weightInKg: Scalars['Float']['input'];
  whereDidYouHearAboutUs?: InputMaybe<WhereDidYouHearAboutUs>;
};

export type ScannedFood = {
  calories?: Maybe<Scalars['Float']['output']>;
  carbsG?: Maybe<Scalars['Float']['output']>;
  createdAt: Scalars['Date']['output'];
  fatsG?: Maybe<Scalars['Float']['output']>;
  fiberG?: Maybe<Scalars['Float']['output']>;
  foodDescription?: Maybe<Scalars['String']['output']>;
  grams?: Maybe<Scalars['Float']['output']>;
  healthScore?: Maybe<Scalars['Float']['output']>;
  id: Scalars['ID']['output'];
  imageUrl?: Maybe<Scalars['String']['output']>;
  ingredients?: Maybe<Array<Ingredient>>;
  portions?: Maybe<Scalars['Float']['output']>;
  proteinG?: Maybe<Scalars['Float']['output']>;
  review?: Maybe<Review>;
  scanningError?: Maybe<Scalars['String']['output']>;
  sodiumMg?: Maybe<Scalars['Float']['output']>;
  status: ScanningStatus;
  sugarG?: Maybe<Scalars['Float']['output']>;
  title?: Maybe<Scalars['String']['output']>;
  updatedAt: Scalars['Date']['output'];
  userComment?: Maybe<Scalars['String']['output']>;
  userId: Scalars['ID']['output'];
};

export enum ScanningStatus {
  Completed = 'COMPLETED',
  Failed = 'FAILED',
  InProgress = 'IN_PROGRESS'
}

export type SendFeedbackImprovementsInput = {
  feedback: Scalars['String']['input'];
};

export type SendFeedbackInput = {
  feedback: Scalars['String']['input'];
  stars: Scalars['Int']['input'];
};

export type Source = {
  title: Scalars['String']['output'];
  url: Scalars['String']['output'];
};

export enum SpecificDiet {
  Classic = 'CLASSIC',
  Keto = 'KETO',
  LowCarb = 'LOW_CARB',
  Mediterranean = 'MEDITERRANEAN',
  Pescetarian = 'PESCETARIAN',
  Vegan = 'VEGAN',
  Vegetarian = 'VEGETARIAN'
}

export enum StoppingYou {
  BusySchedule = 'BUSY_SCHEDULE',
  LackConsistency = 'LACK_CONSISTENCY',
  LackMealInspiration = 'LACK_MEAL_INSPIRATION',
  LackSupport = 'LACK_SUPPORT',
  UnhealthyEatingHabits = 'UNHEALTHY_EATING_HABITS'
}

export enum Store {
  Amazon = 'AMAZON',
  AppStore = 'APP_STORE',
  PlayStore = 'PLAY_STORE',
  Stripe = 'STRIPE'
}

export type Subscription = {
  appUserId: Scalars['String']['output'];
  countryCode?: Maybe<Scalars['String']['output']>;
  currency?: Maybe<Scalars['String']['output']>;
  entitlementId?: Maybe<Scalars['String']['output']>;
  entitlementIds?: Maybe<Array<Scalars['String']['output']>>;
  environment: Environment;
  eventId: Scalars['String']['output'];
  eventTimestamp: Scalars['DateTime']['output'];
  eventType: SubscriptionEventType;
  expirationAt?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['ID']['output'];
  isActive?: Maybe<Scalars['Boolean']['output']>;
  isFamilyShare?: Maybe<Scalars['Boolean']['output']>;
  offerCode?: Maybe<Scalars['String']['output']>;
  originalAppUserId?: Maybe<Scalars['String']['output']>;
  originalTransactionId?: Maybe<Scalars['String']['output']>;
  periodType: PeriodType;
  presentedOfferingId?: Maybe<Scalars['String']['output']>;
  price?: Maybe<Scalars['Float']['output']>;
  productId: Scalars['String']['output'];
  purchasedAt: Scalars['DateTime']['output'];
  store: Store;
  transactionId?: Maybe<Scalars['String']['output']>;
};

export enum SubscriptionEventType {
  BillingIssue = 'BILLING_ISSUE',
  Cancellation = 'CANCELLATION',
  Expiration = 'EXPIRATION',
  InitialPurchase = 'INITIAL_PURCHASE',
  NonRenewingPurchase = 'NON_RENEWING_PURCHASE',
  ProductChange = 'PRODUCT_CHANGE',
  Renewal = 'RENEWAL',
  SubscriptionPaused = 'SUBSCRIPTION_PAUSED',
  Uncancellation = 'UNCANCELLATION'
}

export enum UnitSystem {
  Imperial = 'IMPERIAL',
  Metric = 'METRIC'
}

export enum UnitType {
  FluidOunce = 'FLUID_OUNCE',
  Milliliter = 'MILLILITER'
}

export type User = {
  authMethod: AuthMethod;
  email?: Maybe<Scalars['String']['output']>;
  firstUsedFeatureInfo?: Maybe<FirstUsedFeatureInfo>;
  id: Scalars['ID']['output'];
  isManualSubscription?: Maybe<Scalars['Boolean']['output']>;
  isScanningInstructionsShown?: Maybe<Scalars['Boolean']['output']>;
  lastReviewRequestedAt: Scalars['Date']['output'];
  role: UserRole;
};

export type UserDto = {
  email?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  isManualSubscription?: Maybe<Scalars['Boolean']['output']>;
  isScanningInstructionsShown?: Maybe<Scalars['Boolean']['output']>;
  lastReviewRequestedAt: Scalars['Date']['output'];
};

export type UserInfo = {
  accomplishment: Accomplishment;
  bornDate: Scalars['Date']['output'];
  gender: Gender;
  goal: Goal;
  goalWeightInKg?: Maybe<Scalars['Float']['output']>;
  heightInCm: Scalars['Float']['output'];
  howManyWorkouts: HowManyWorkouts;
  id: Scalars['ID']['output'];
  referralCode?: Maybe<Scalars['String']['output']>;
  specificDiet: SpecificDiet;
  speedPerWeek?: Maybe<Scalars['Float']['output']>;
  stoppingYou: StoppingYou;
  unitSystem: UnitSystem;
  userId: Scalars['ID']['output'];
  voiceModeLang?: Maybe<Scalars['String']['output']>;
  weightInKg: Scalars['Float']['output'];
  whereDidYouHearAboutUs?: Maybe<WhereDidYouHearAboutUs>;
};

export enum UserRole {
  Admin = 'ADMIN',
  User = 'USER'
}

export type WaterTrackerRecord = {
  createdAt: Scalars['Date']['output'];
  id: Scalars['ID']['output'];
  recordedMl: Scalars['Float']['output'];
  userId: Scalars['ID']['output'];
};

export type WaterTrackerSettings = {
  id: Scalars['ID']['output'];
  isWaterTrackerEnabled: Scalars['Boolean']['output'];
  stepMl: Scalars['Float']['output'];
  unitType: UnitType;
  userId: Scalars['ID']['output'];
};

export type WeightDynamic = {
  currentWeightKg: Scalars['Float']['output'];
  goalWeightKg: Scalars['Float']['output'];
  id: Scalars['ID']['output'];
  startedWithWeightKg: Scalars['Float']['output'];
  userId: Scalars['ID']['output'];
  weightStatistic: Array<WeightStatistic>;
};

export type WeightStatistic = {
  date: Scalars['Date']['output'];
  weightKg: Scalars['Float']['output'];
};

export enum WhereDidYouHearAboutUs {
  AppStore = 'APP_STORE',
  FriendsOrFamily = 'FRIENDS_OR_FAMILY',
  Google = 'GOOGLE',
  Instagram = 'INSTAGRAM',
  Other = 'OTHER',
  Tiktok = 'TIKTOK',
  X = 'X',
  Youtube = 'YOUTUBE'
}



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = {}, TContext = {}, TArgs = {}> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = {}, TContext = {}, TArgs = {}> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = {}, TContext = {}> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = {}, TContext = {}> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = {}, TParent = {}, TContext = {}, TArgs = {}> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;



/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  Accomplishment: Accomplishment;
  AddBarcodedFoodReviewInput: AddBarcodedFoodReviewInput;
  AddScannedFoodReviewInput: AddScannedFoodReviewInput;
  AddWeightUpdateInput: AddWeightUpdateInput;
  Affiliate: ResolverTypeWrapper<Affiliate>;
  AffiliateAuthResponse: ResolverTypeWrapper<AffiliateAuthResponse>;
  AffiliateConversion: ResolverTypeWrapper<AffiliateConversion>;
  AffiliateDTO: ResolverTypeWrapper<AffiliateDto>;
  AffiliateStats: ResolverTypeWrapper<AffiliateStats>;
  AuthMethod: AuthMethod;
  AuthResponse: ResolverTypeWrapper<AuthResponse>;
  AuthThrowThirdPartyInput: AuthThrowThirdPartyInput;
  BarcodedFood: ResolverTypeWrapper<BarcodedFood>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  ChangeAffiliateCodeInput: ChangeAffiliateCodeInput;
  ChangeBarcodedFoodInput: ChangeBarcodedFoodInput;
  ChangeDailyNotificationsInput: ChangeDailyNotificationsInput;
  ChangeDailyRecommendationsInput: ChangeDailyRecommendationsInput;
  ChangeNotificationInput: ChangeNotificationInput;
  ChangeOnboardingCompletionInput: ChangeOnboardingCompletionInput;
  ChangeRegisteredActivityInput: ChangeRegisteredActivityInput;
  ChangeScannedFoodInput: ChangeScannedFoodInput;
  ChangeUserInfoInput: ChangeUserInfoInput;
  ChangeUserInput: ChangeUserInput;
  ChangeWaterTrackerRecordInput: ChangeWaterTrackerRecordInput;
  ChangeWaterTrackerSettingsInput: ChangeWaterTrackerSettingsInput;
  ChatMessage: ResolverTypeWrapper<ChatMessage>;
  ChatMessageFeature: ChatMessageFeature;
  ChatMessageFrom: ChatMessageFrom;
  CoachChat: ResolverTypeWrapper<CoachChat>;
  ConversionStatus: ResolverTypeWrapper<ConversionStatus>;
  CreateChatMessageInput: CreateChatMessageInput;
  CreateRegisteredActivityInput: CreateRegisteredActivityInput;
  DailyLimitations: ResolverTypeWrapper<DailyLimitations>;
  DailyNormAndLeft: ResolverTypeWrapper<DailyNormAndLeft>;
  DailyNotifications: ResolverTypeWrapper<DailyNotifications>;
  DailyRecommendations: ResolverTypeWrapper<DailyRecommendations>;
  DailyRecommendationsDto: ResolverTypeWrapper<DailyRecommendationsDto>;
  Date: ResolverTypeWrapper<Scalars['Date']['output']>;
  DateTime: ResolverTypeWrapper<Scalars['DateTime']['output']>;
  DayStatistic: ResolverTypeWrapper<DayStatistic>;
  Environment: Environment;
  FirstUsedFeature: FirstUsedFeature;
  FirstUsedFeatureInfo: ResolverTypeWrapper<FirstUsedFeatureInfo>;
  Float: ResolverTypeWrapper<Scalars['Float']['output']>;
  Gender: Gender;
  GetAppropriateDailyRecommendationsInput: GetAppropriateDailyRecommendationsInput;
  GetChatMessagesInput: GetChatMessagesInput;
  GetChatMessagesResponse: ResolverTypeWrapper<GetChatMessagesResponse>;
  GetCoachChatsResponse: ResolverTypeWrapper<GetCoachChatsResponse>;
  GetHomeStatisticByDayInput: GetHomeStatisticByDayInput;
  GetHomeStatisticByDayResponse: ResolverTypeWrapper<GetHomeStatisticByDayResponse>;
  GetNewCaloriesRecommendationsInput: GetNewCaloriesRecommendationsInput;
  GetOneCoachChatInput: GetOneCoachChatInput;
  GetStatisticsByDateRangeInput: GetStatisticsByDateRangeInput;
  GetStatisticsByDateRangeResponse: ResolverTypeWrapper<GetStatisticsByDateRangeResponse>;
  GetTodayWaterTrackerRecordInput: GetTodayWaterTrackerRecordInput;
  Goal: Goal;
  HowManyWorkouts: HowManyWorkouts;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  Ingredient: ResolverTypeWrapper<Ingredient>;
  IngredientInput: IngredientInput;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  LastNotificationsSentAt: ResolverTypeWrapper<LastNotificationsSentAt>;
  LoginAffiliateInput: LoginAffiliateInput;
  Mutation: ResolverTypeWrapper<{}>;
  NewCaloriesRecommendationsDto: ResolverTypeWrapper<NewCaloriesRecommendationsDto>;
  Notification: ResolverTypeWrapper<Notification>;
  NotificationType: NotificationType;
  NotificationWithTime: ResolverTypeWrapper<NotificationWithTime>;
  NotificationWithTimeInput: NotificationWithTimeInput;
  OffsetLimitInput: OffsetLimitInput;
  OnboardingCompletion: ResolverTypeWrapper<OnboardingCompletion>;
  PeriodType: PeriodType;
  Query: ResolverTypeWrapper<{}>;
  RegisterAffiliateInput: RegisterAffiliateInput;
  RegisteredActivity: ResolverTypeWrapper<RegisteredActivity>;
  RegisteredActivityType: RegisteredActivityType;
  RegisteredIntensityLevel: RegisteredIntensityLevel;
  Review: ResolverTypeWrapper<Review>;
  ReviewInput: ReviewInput;
  SaveDailyRecommendationsInput: SaveDailyRecommendationsInput;
  SaveUserInfoInput: SaveUserInfoInput;
  ScannedFood: ResolverTypeWrapper<ScannedFood>;
  ScanningStatus: ScanningStatus;
  SendFeedbackImprovementsInput: SendFeedbackImprovementsInput;
  SendFeedbackInput: SendFeedbackInput;
  Source: ResolverTypeWrapper<Source>;
  SpecificDiet: SpecificDiet;
  StoppingYou: StoppingYou;
  Store: Store;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  Subscription: ResolverTypeWrapper<{}>;
  SubscriptionEventType: SubscriptionEventType;
  UnitSystem: UnitSystem;
  UnitType: UnitType;
  User: ResolverTypeWrapper<User>;
  UserDTO: ResolverTypeWrapper<UserDto>;
  UserInfo: ResolverTypeWrapper<UserInfo>;
  UserRole: UserRole;
  WaterTrackerRecord: ResolverTypeWrapper<WaterTrackerRecord>;
  WaterTrackerSettings: ResolverTypeWrapper<WaterTrackerSettings>;
  WeightDynamic: ResolverTypeWrapper<WeightDynamic>;
  WeightStatistic: ResolverTypeWrapper<WeightStatistic>;
  WhereDidYouHearAboutUs: WhereDidYouHearAboutUs;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  AddBarcodedFoodReviewInput: AddBarcodedFoodReviewInput;
  AddScannedFoodReviewInput: AddScannedFoodReviewInput;
  AddWeightUpdateInput: AddWeightUpdateInput;
  Affiliate: Affiliate;
  AffiliateAuthResponse: AffiliateAuthResponse;
  AffiliateConversion: AffiliateConversion;
  AffiliateDTO: AffiliateDto;
  AffiliateStats: AffiliateStats;
  AuthResponse: AuthResponse;
  AuthThrowThirdPartyInput: AuthThrowThirdPartyInput;
  BarcodedFood: BarcodedFood;
  Boolean: Scalars['Boolean']['output'];
  ChangeAffiliateCodeInput: ChangeAffiliateCodeInput;
  ChangeBarcodedFoodInput: ChangeBarcodedFoodInput;
  ChangeDailyNotificationsInput: ChangeDailyNotificationsInput;
  ChangeDailyRecommendationsInput: ChangeDailyRecommendationsInput;
  ChangeNotificationInput: ChangeNotificationInput;
  ChangeOnboardingCompletionInput: ChangeOnboardingCompletionInput;
  ChangeRegisteredActivityInput: ChangeRegisteredActivityInput;
  ChangeScannedFoodInput: ChangeScannedFoodInput;
  ChangeUserInfoInput: ChangeUserInfoInput;
  ChangeUserInput: ChangeUserInput;
  ChangeWaterTrackerRecordInput: ChangeWaterTrackerRecordInput;
  ChangeWaterTrackerSettingsInput: ChangeWaterTrackerSettingsInput;
  ChatMessage: ChatMessage;
  CoachChat: CoachChat;
  ConversionStatus: ConversionStatus;
  CreateChatMessageInput: CreateChatMessageInput;
  CreateRegisteredActivityInput: CreateRegisteredActivityInput;
  DailyLimitations: DailyLimitations;
  DailyNormAndLeft: DailyNormAndLeft;
  DailyNotifications: DailyNotifications;
  DailyRecommendations: DailyRecommendations;
  DailyRecommendationsDto: DailyRecommendationsDto;
  Date: Scalars['Date']['output'];
  DateTime: Scalars['DateTime']['output'];
  DayStatistic: DayStatistic;
  FirstUsedFeatureInfo: FirstUsedFeatureInfo;
  Float: Scalars['Float']['output'];
  GetAppropriateDailyRecommendationsInput: GetAppropriateDailyRecommendationsInput;
  GetChatMessagesInput: GetChatMessagesInput;
  GetChatMessagesResponse: GetChatMessagesResponse;
  GetCoachChatsResponse: GetCoachChatsResponse;
  GetHomeStatisticByDayInput: GetHomeStatisticByDayInput;
  GetHomeStatisticByDayResponse: GetHomeStatisticByDayResponse;
  GetNewCaloriesRecommendationsInput: GetNewCaloriesRecommendationsInput;
  GetOneCoachChatInput: GetOneCoachChatInput;
  GetStatisticsByDateRangeInput: GetStatisticsByDateRangeInput;
  GetStatisticsByDateRangeResponse: GetStatisticsByDateRangeResponse;
  GetTodayWaterTrackerRecordInput: GetTodayWaterTrackerRecordInput;
  ID: Scalars['ID']['output'];
  Ingredient: Ingredient;
  IngredientInput: IngredientInput;
  Int: Scalars['Int']['output'];
  LastNotificationsSentAt: LastNotificationsSentAt;
  LoginAffiliateInput: LoginAffiliateInput;
  Mutation: {};
  NewCaloriesRecommendationsDto: NewCaloriesRecommendationsDto;
  Notification: Notification;
  NotificationWithTime: NotificationWithTime;
  NotificationWithTimeInput: NotificationWithTimeInput;
  OffsetLimitInput: OffsetLimitInput;
  OnboardingCompletion: OnboardingCompletion;
  Query: {};
  RegisterAffiliateInput: RegisterAffiliateInput;
  RegisteredActivity: RegisteredActivity;
  Review: Review;
  ReviewInput: ReviewInput;
  SaveDailyRecommendationsInput: SaveDailyRecommendationsInput;
  SaveUserInfoInput: SaveUserInfoInput;
  ScannedFood: ScannedFood;
  SendFeedbackImprovementsInput: SendFeedbackImprovementsInput;
  SendFeedbackInput: SendFeedbackInput;
  Source: Source;
  String: Scalars['String']['output'];
  Subscription: {};
  User: User;
  UserDTO: UserDto;
  UserInfo: UserInfo;
  WaterTrackerRecord: WaterTrackerRecord;
  WaterTrackerSettings: WaterTrackerSettings;
  WeightDynamic: WeightDynamic;
  WeightStatistic: WeightStatistic;
};

export type ConstraintDirectiveArgs = {
  format?: Maybe<Scalars['String']['input']>;
  max?: Maybe<Scalars['Int']['input']>;
  maxLength?: Maybe<Scalars['Int']['input']>;
  min?: Maybe<Scalars['Int']['input']>;
  minLength?: Maybe<Scalars['Int']['input']>;
  pattern?: Maybe<Scalars['String']['input']>;
};

export type ConstraintDirectiveResolver<Result, Parent, ContextType = any, Args = ConstraintDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export type AffiliateResolvers<ContextType = any, ParentType extends ResolversParentTypes['Affiliate'] = ResolversParentTypes['Affiliate']> = {
  balance?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  conversions?: Resolver<Maybe<Array<ResolversTypes['AffiliateConversion']>>, ParentType, ContextType>;
  email?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  firstName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  lastName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  passwordHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  referralCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  referralUserIds?: Resolver<Maybe<Array<ResolversTypes['ID']>>, ParentType, ContextType>;
  totalEarnings?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AffiliateAuthResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['AffiliateAuthResponse'] = ResolversParentTypes['AffiliateAuthResponse']> = {
  affiliate?: Resolver<Maybe<ResolversTypes['AffiliateDTO']>, ParentType, ContextType>;
  token?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AffiliateConversionResolvers<ContextType = any, ParentType extends ResolversParentTypes['AffiliateConversion'] = ResolversParentTypes['AffiliateConversion']> = {
  firstConversionDate?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AffiliateDtoResolvers<ContextType = any, ParentType extends ResolversParentTypes['AffiliateDTO'] = ResolversParentTypes['AffiliateDTO']> = {
  balance?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  conversions?: Resolver<Maybe<Array<ResolversTypes['AffiliateConversion']>>, ParentType, ContextType>;
  email?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  firstName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  lastName?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  referralCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  referralUserIds?: Resolver<Maybe<Array<ResolversTypes['ID']>>, ParentType, ContextType>;
  totalEarnings?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AffiliateStatsResolvers<ContextType = any, ParentType extends ResolversParentTypes['AffiliateStats'] = ResolversParentTypes['AffiliateStats']> = {
  activeConversions?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  affiliateId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  balance?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  conversions?: Resolver<Array<ResolversTypes['ConversionStatus']>, ParentType, ContextType>;
  email?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  expiredConversions?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  referralCode?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  totalConversions?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  totalEarnings?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  totalReferrals?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AuthResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['AuthResponse'] = ResolversParentTypes['AuthResponse']> = {
  isOnboardingCompleted?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  token?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes['UserDTO']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type BarcodedFoodResolvers<ContextType = any, ParentType extends ResolversParentTypes['BarcodedFood'] = ResolversParentTypes['BarcodedFood']> = {
  barcode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  calories?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  carbsG?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  fatsG?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  fiberG?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  grams?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  healthScore?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  imageUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  ingredients?: Resolver<Maybe<Array<ResolversTypes['Ingredient']>>, ParentType, ContextType>;
  proteinG?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  review?: Resolver<Maybe<ResolversTypes['Review']>, ParentType, ContextType>;
  scanningError?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sodiumMg?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['ScanningStatus'], ParentType, ContextType>;
  sugarG?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  userComment?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ChatMessageResolvers<ContextType = any, ParentType extends ResolversParentTypes['ChatMessage'] = ResolversParentTypes['ChatMessage']> = {
  chatId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  feature?: Resolver<Maybe<ResolversTypes['ChatMessageFeature']>, ParentType, ContextType>;
  fileUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  from?: Resolver<ResolversTypes['ChatMessageFrom'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  imageUrls?: Resolver<Maybe<Array<ResolversTypes['String']>>, ParentType, ContextType>;
  sources?: Resolver<Maybe<Array<ResolversTypes['Source']>>, ParentType, ContextType>;
  text?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type CoachChatResolvers<ContextType = any, ParentType extends ResolversParentTypes['CoachChat'] = ResolversParentTypes['CoachChat']> = {
  createdAt?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ConversionStatusResolvers<ContextType = any, ParentType extends ResolversParentTypes['ConversionStatus'] = ResolversParentTypes['ConversionStatus']> = {
  daysRemaining?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  daysSinceFirstConversion?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  firstConversionDate?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  isActive?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type DailyLimitationsResolvers<ContextType = any, ParentType extends ResolversParentTypes['DailyLimitations'] = ResolversParentTypes['DailyLimitations']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  usedChatMessage?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  usedFixScanner?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  usedScanner?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  usedUploadImage?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type DailyNormAndLeftResolvers<ContextType = any, ParentType extends ResolversParentTypes['DailyNormAndLeft'] = ResolversParentTypes['DailyNormAndLeft']> = {
  dailyNorm?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  left?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type DailyNotificationsResolvers<ContextType = any, ParentType extends ResolversParentTypes['DailyNotifications'] = ResolversParentTypes['DailyNotifications']> = {
  isActive?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  notificationWithTime?: Resolver<Maybe<Array<Maybe<ResolversTypes['NotificationWithTime']>>>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type DailyRecommendationsResolvers<ContextType = any, ParentType extends ResolversParentTypes['DailyRecommendations'] = ResolversParentTypes['DailyRecommendations']> = {
  calories?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  carbs?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  fats?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  fiber?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  healthScore?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  protein?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  sodium?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  sugar?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type DailyRecommendationsDtoResolvers<ContextType = any, ParentType extends ResolversParentTypes['DailyRecommendationsDto'] = ResolversParentTypes['DailyRecommendationsDto']> = {
  calories?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  carbs?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  fats?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  fiber?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  healthScore?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  protein?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  sodium?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  sugar?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export interface DateScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['Date'], any> {
  name: 'Date';
}

export interface DateTimeScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['DateTime'], any> {
  name: 'DateTime';
}

export type DayStatisticResolvers<ContextType = any, ParentType extends ResolversParentTypes['DayStatistic'] = ResolversParentTypes['DayStatistic']> = {
  calories?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  carbs?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  date?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  fats?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  protein?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type FirstUsedFeatureInfoResolvers<ContextType = any, ParentType extends ResolversParentTypes['FirstUsedFeatureInfo'] = ResolversParentTypes['FirstUsedFeatureInfo']> = {
  date?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  feature?: Resolver<ResolversTypes['FirstUsedFeature'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type GetChatMessagesResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['GetChatMessagesResponse'] = ResolversParentTypes['GetChatMessagesResponse']> = {
  hasMore?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  messages?: Resolver<Array<ResolversTypes['ChatMessage']>, ParentType, ContextType>;
  nextOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type GetCoachChatsResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['GetCoachChatsResponse'] = ResolversParentTypes['GetCoachChatsResponse']> = {
  chats?: Resolver<Array<ResolversTypes['CoachChat']>, ParentType, ContextType>;
  hasMore?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  nextOffset?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type GetHomeStatisticByDayResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['GetHomeStatisticByDayResponse'] = ResolversParentTypes['GetHomeStatisticByDayResponse']> = {
  barcodedFoods?: Resolver<Array<ResolversTypes['BarcodedFood']>, ParentType, ContextType>;
  calories?: Resolver<ResolversTypes['DailyNormAndLeft'], ParentType, ContextType>;
  carbs?: Resolver<ResolversTypes['DailyNormAndLeft'], ParentType, ContextType>;
  fats?: Resolver<ResolversTypes['DailyNormAndLeft'], ParentType, ContextType>;
  fiber?: Resolver<ResolversTypes['DailyNormAndLeft'], ParentType, ContextType>;
  healthScore?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  protein?: Resolver<ResolversTypes['DailyNormAndLeft'], ParentType, ContextType>;
  registeredActivities?: Resolver<Array<ResolversTypes['RegisteredActivity']>, ParentType, ContextType>;
  scannedFoods?: Resolver<Array<ResolversTypes['ScannedFood']>, ParentType, ContextType>;
  sodium?: Resolver<ResolversTypes['DailyNormAndLeft'], ParentType, ContextType>;
  sugar?: Resolver<ResolversTypes['DailyNormAndLeft'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type GetStatisticsByDateRangeResponseResolvers<ContextType = any, ParentType extends ResolversParentTypes['GetStatisticsByDateRangeResponse'] = ResolversParentTypes['GetStatisticsByDateRangeResponse']> = {
  calories?: Resolver<ResolversTypes['DailyNormAndLeft'], ParentType, ContextType>;
  days?: Resolver<Array<ResolversTypes['DayStatistic']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type IngredientResolvers<ContextType = any, ParentType extends ResolversParentTypes['Ingredient'] = ResolversParentTypes['Ingredient']> = {
  calories?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  portion?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type LastNotificationsSentAtResolvers<ContextType = any, ParentType extends ResolversParentTypes['LastNotificationsSentAt'] = ResolversParentTypes['LastNotificationsSentAt']> = {
  consistencyTip?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  firstScanReminder?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  gentleNudge?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  goalReminder?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  lastTouch?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  logFoodReminder?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  subscriptionDiscountReminder?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  trialEndReminder?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  updateWeightReminder?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  weekComplete?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  welcome?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  addBarcodedFoodReview?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationAddBarcodedFoodReviewArgs, 'input'>>;
  addScannedFoodReview?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationAddScannedFoodReviewArgs, 'input'>>;
  addWeightUpdate?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationAddWeightUpdateArgs, 'input'>>;
  authThrowThirdParty?: Resolver<ResolversTypes['AuthResponse'], ParentType, ContextType, RequireFields<MutationAuthThrowThirdPartyArgs, 'input'>>;
  changeAffiliateCode?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationChangeAffiliateCodeArgs, 'input'>>;
  changeBarcodedFood?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationChangeBarcodedFoodArgs, 'input'>>;
  changeDailyNotifications?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationChangeDailyNotificationsArgs, 'input'>>;
  changeDailyRecommendations?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, Partial<MutationChangeDailyRecommendationsArgs>>;
  changeNotification?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationChangeNotificationArgs, 'input'>>;
  changeOnboardingCompletion?: Resolver<ResolversTypes['OnboardingCompletion'], ParentType, ContextType, RequireFields<MutationChangeOnboardingCompletionArgs, 'input'>>;
  changeRegisteredActivity?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationChangeRegisteredActivityArgs, 'input'>>;
  changeScannedFood?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationChangeScannedFoodArgs, 'input'>>;
  changeUser?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationChangeUserArgs, 'input'>>;
  changeUserInfo?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationChangeUserInfoArgs, 'input'>>;
  changeWaterTrackerRecord?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationChangeWaterTrackerRecordArgs, 'input'>>;
  changeWaterTrackerSettings?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationChangeWaterTrackerSettingsArgs, 'input'>>;
  checkAffiliateCode?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationCheckAffiliateCodeArgs, 'referralCode'>>;
  createChatMessage?: Resolver<ResolversTypes['ChatMessage'], ParentType, ContextType, Partial<MutationCreateChatMessageArgs>>;
  createRegisteredActivity?: Resolver<ResolversTypes['RegisteredActivity'], ParentType, ContextType, RequireFields<MutationCreateRegisteredActivityArgs, 'input'>>;
  deleteAccount?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  deleteBarcodedFood?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteBarcodedFoodArgs, 'barcodedFoodId'>>;
  deleteRegisteredActivity?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteRegisteredActivityArgs, 'registeredActivityId'>>;
  deleteScannedFood?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationDeleteScannedFoodArgs, 'scannedFoodId'>>;
  loginAffiliate?: Resolver<ResolversTypes['AffiliateAuthResponse'], ParentType, ContextType, RequireFields<MutationLoginAffiliateArgs, 'input'>>;
  registerAffiliate?: Resolver<ResolversTypes['AffiliateAuthResponse'], ParentType, ContextType, RequireFields<MutationRegisterAffiliateArgs, 'input'>>;
  saveDailyRecommendations?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, Partial<MutationSaveDailyRecommendationsArgs>>;
  saveUserInfo?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationSaveUserInfoArgs, 'input'>>;
  sendFeedback?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationSendFeedbackArgs, 'input'>>;
  sendFeedbackImprovements?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationSendFeedbackImprovementsArgs, 'input'>>;
};

export type NewCaloriesRecommendationsDtoResolvers<ContextType = any, ParentType extends ResolversParentTypes['NewCaloriesRecommendationsDto'] = ResolversParentTypes['NewCaloriesRecommendationsDto']> = {
  newCalories?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  previousCalories?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type NotificationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Notification'] = ResolversParentTypes['Notification']> = {
  dailyNotifications?: Resolver<Maybe<ResolversTypes['DailyNotifications']>, ParentType, ContextType>;
  expirationTime?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  isActive?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  lastNotificationsSentAt?: Resolver<Maybe<ResolversTypes['LastNotificationsSentAt']>, ParentType, ContextType>;
  lastRequestedAt?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  token?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type NotificationWithTimeResolvers<ContextType = any, ParentType extends ResolversParentTypes['NotificationWithTime'] = ResolversParentTypes['NotificationWithTime']> = {
  lastSentAt?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  time?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['NotificationType'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type OnboardingCompletionResolvers<ContextType = any, ParentType extends ResolversParentTypes['OnboardingCompletion'] = ResolversParentTypes['OnboardingCompletion']> = {
  createdAt?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  step?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  uniqueId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  getAffiliateStats?: Resolver<ResolversTypes['AffiliateStats'], ParentType, ContextType>;
  getAppropriateDailyRecommendations?: Resolver<ResolversTypes['DailyRecommendationsDto'], ParentType, ContextType, Partial<QueryGetAppropriateDailyRecommendationsArgs>>;
  getBarcodedFood?: Resolver<ResolversTypes['BarcodedFood'], ParentType, ContextType, RequireFields<QueryGetBarcodedFoodArgs, 'barcodedFoodId'>>;
  getChatMessages?: Resolver<ResolversTypes['GetChatMessagesResponse'], ParentType, ContextType, Partial<QueryGetChatMessagesArgs>>;
  getCoachChats?: Resolver<Maybe<ResolversTypes['GetCoachChatsResponse']>, ParentType, ContextType, Partial<QueryGetCoachChatsArgs>>;
  getDailyRecommendations?: Resolver<ResolversTypes['DailyRecommendations'], ParentType, ContextType>;
  getHomeStatisticByDay?: Resolver<ResolversTypes['GetHomeStatisticByDayResponse'], ParentType, ContextType, RequireFields<QueryGetHomeStatisticByDayArgs, 'input'>>;
  getNewCaloriesRecommendations?: Resolver<ResolversTypes['NewCaloriesRecommendationsDto'], ParentType, ContextType, RequireFields<QueryGetNewCaloriesRecommendationsArgs, 'input'>>;
  getNotification?: Resolver<Maybe<ResolversTypes['Notification']>, ParentType, ContextType>;
  getOnboardingCompletion?: Resolver<ResolversTypes['OnboardingCompletion'], ParentType, ContextType>;
  getOneCoachChat?: Resolver<ResolversTypes['CoachChat'], ParentType, ContextType, Partial<QueryGetOneCoachChatArgs>>;
  getRegisteredActivity?: Resolver<ResolversTypes['RegisteredActivity'], ParentType, ContextType, RequireFields<QueryGetRegisteredActivityArgs, 'registeredActivityId'>>;
  getScannedFood?: Resolver<ResolversTypes['ScannedFood'], ParentType, ContextType, RequireFields<QueryGetScannedFoodArgs, 'scannedFoodId'>>;
  getStatisticsByDateRange?: Resolver<ResolversTypes['GetStatisticsByDateRangeResponse'], ParentType, ContextType, RequireFields<QueryGetStatisticsByDateRangeArgs, 'input'>>;
  getTodayWaterTrackerRecord?: Resolver<ResolversTypes['WaterTrackerRecord'], ParentType, ContextType, RequireFields<QueryGetTodayWaterTrackerRecordArgs, 'input'>>;
  getUserByToken?: Resolver<ResolversTypes['AuthResponse'], ParentType, ContextType>;
  getUserInfo?: Resolver<ResolversTypes['UserInfo'], ParentType, ContextType>;
  getWaterTrackerSettings?: Resolver<ResolversTypes['WaterTrackerSettings'], ParentType, ContextType>;
  getWeightDynamic?: Resolver<Maybe<ResolversTypes['WeightDynamic']>, ParentType, ContextType>;
};

export type RegisteredActivityResolvers<ContextType = any, ParentType extends ResolversParentTypes['RegisteredActivity'] = ResolversParentTypes['RegisteredActivity']> = {
  calories?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  durationMin?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  intensityLevel?: Resolver<ResolversTypes['RegisteredIntensityLevel'], ParentType, ContextType>;
  type?: Resolver<ResolversTypes['RegisteredActivityType'], ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ReviewResolvers<ContextType = any, ParentType extends ResolversParentTypes['Review'] = ResolversParentTypes['Review']> = {
  addedAt?: Resolver<Maybe<ResolversTypes['Date']>, ParentType, ContextType>;
  feedback?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  stars?: Resolver<Maybe<ResolversTypes['Int']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ScannedFoodResolvers<ContextType = any, ParentType extends ResolversParentTypes['ScannedFood'] = ResolversParentTypes['ScannedFood']> = {
  calories?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  carbsG?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  createdAt?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  fatsG?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  fiberG?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  foodDescription?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  grams?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  healthScore?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  imageUrl?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  ingredients?: Resolver<Maybe<Array<ResolversTypes['Ingredient']>>, ParentType, ContextType>;
  portions?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  proteinG?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  review?: Resolver<Maybe<ResolversTypes['Review']>, ParentType, ContextType>;
  scanningError?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  sodiumMg?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['ScanningStatus'], ParentType, ContextType>;
  sugarG?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  title?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  updatedAt?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  userComment?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SourceResolvers<ContextType = any, ParentType extends ResolversParentTypes['Source'] = ResolversParentTypes['Source']> = {
  title?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  url?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type SubscriptionResolvers<ContextType = any, ParentType extends ResolversParentTypes['Subscription'] = ResolversParentTypes['Subscription']> = {
  appUserId?: SubscriptionResolver<ResolversTypes['String'], "appUserId", ParentType, ContextType>;
  countryCode?: SubscriptionResolver<Maybe<ResolversTypes['String']>, "countryCode", ParentType, ContextType>;
  currency?: SubscriptionResolver<Maybe<ResolversTypes['String']>, "currency", ParentType, ContextType>;
  entitlementId?: SubscriptionResolver<Maybe<ResolversTypes['String']>, "entitlementId", ParentType, ContextType>;
  entitlementIds?: SubscriptionResolver<Maybe<Array<ResolversTypes['String']>>, "entitlementIds", ParentType, ContextType>;
  environment?: SubscriptionResolver<ResolversTypes['Environment'], "environment", ParentType, ContextType>;
  eventId?: SubscriptionResolver<ResolversTypes['String'], "eventId", ParentType, ContextType>;
  eventTimestamp?: SubscriptionResolver<ResolversTypes['DateTime'], "eventTimestamp", ParentType, ContextType>;
  eventType?: SubscriptionResolver<ResolversTypes['SubscriptionEventType'], "eventType", ParentType, ContextType>;
  expirationAt?: SubscriptionResolver<Maybe<ResolversTypes['DateTime']>, "expirationAt", ParentType, ContextType>;
  id?: SubscriptionResolver<ResolversTypes['ID'], "id", ParentType, ContextType>;
  isActive?: SubscriptionResolver<Maybe<ResolversTypes['Boolean']>, "isActive", ParentType, ContextType>;
  isFamilyShare?: SubscriptionResolver<Maybe<ResolversTypes['Boolean']>, "isFamilyShare", ParentType, ContextType>;
  offerCode?: SubscriptionResolver<Maybe<ResolversTypes['String']>, "offerCode", ParentType, ContextType>;
  originalAppUserId?: SubscriptionResolver<Maybe<ResolversTypes['String']>, "originalAppUserId", ParentType, ContextType>;
  originalTransactionId?: SubscriptionResolver<Maybe<ResolversTypes['String']>, "originalTransactionId", ParentType, ContextType>;
  periodType?: SubscriptionResolver<ResolversTypes['PeriodType'], "periodType", ParentType, ContextType>;
  presentedOfferingId?: SubscriptionResolver<Maybe<ResolversTypes['String']>, "presentedOfferingId", ParentType, ContextType>;
  price?: SubscriptionResolver<Maybe<ResolversTypes['Float']>, "price", ParentType, ContextType>;
  productId?: SubscriptionResolver<ResolversTypes['String'], "productId", ParentType, ContextType>;
  purchasedAt?: SubscriptionResolver<ResolversTypes['DateTime'], "purchasedAt", ParentType, ContextType>;
  store?: SubscriptionResolver<ResolversTypes['Store'], "store", ParentType, ContextType>;
  transactionId?: SubscriptionResolver<Maybe<ResolversTypes['String']>, "transactionId", ParentType, ContextType>;
};

export type UserResolvers<ContextType = any, ParentType extends ResolversParentTypes['User'] = ResolversParentTypes['User']> = {
  authMethod?: Resolver<ResolversTypes['AuthMethod'], ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  firstUsedFeatureInfo?: Resolver<Maybe<ResolversTypes['FirstUsedFeatureInfo']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  isManualSubscription?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isScanningInstructionsShown?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  lastReviewRequestedAt?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  role?: Resolver<ResolversTypes['UserRole'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type UserDtoResolvers<ContextType = any, ParentType extends ResolversParentTypes['UserDTO'] = ResolversParentTypes['UserDTO']> = {
  email?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  isManualSubscription?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  isScanningInstructionsShown?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  lastReviewRequestedAt?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type UserInfoResolvers<ContextType = any, ParentType extends ResolversParentTypes['UserInfo'] = ResolversParentTypes['UserInfo']> = {
  accomplishment?: Resolver<ResolversTypes['Accomplishment'], ParentType, ContextType>;
  bornDate?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  gender?: Resolver<ResolversTypes['Gender'], ParentType, ContextType>;
  goal?: Resolver<ResolversTypes['Goal'], ParentType, ContextType>;
  goalWeightInKg?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  heightInCm?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  howManyWorkouts?: Resolver<ResolversTypes['HowManyWorkouts'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  referralCode?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  specificDiet?: Resolver<ResolversTypes['SpecificDiet'], ParentType, ContextType>;
  speedPerWeek?: Resolver<Maybe<ResolversTypes['Float']>, ParentType, ContextType>;
  stoppingYou?: Resolver<ResolversTypes['StoppingYou'], ParentType, ContextType>;
  unitSystem?: Resolver<ResolversTypes['UnitSystem'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  voiceModeLang?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  weightInKg?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  whereDidYouHearAboutUs?: Resolver<Maybe<ResolversTypes['WhereDidYouHearAboutUs']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type WaterTrackerRecordResolvers<ContextType = any, ParentType extends ResolversParentTypes['WaterTrackerRecord'] = ResolversParentTypes['WaterTrackerRecord']> = {
  createdAt?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  recordedMl?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type WaterTrackerSettingsResolvers<ContextType = any, ParentType extends ResolversParentTypes['WaterTrackerSettings'] = ResolversParentTypes['WaterTrackerSettings']> = {
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  isWaterTrackerEnabled?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  stepMl?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  unitType?: Resolver<ResolversTypes['UnitType'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type WeightDynamicResolvers<ContextType = any, ParentType extends ResolversParentTypes['WeightDynamic'] = ResolversParentTypes['WeightDynamic']> = {
  currentWeightKg?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  goalWeightKg?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  startedWithWeightKg?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  userId?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  weightStatistic?: Resolver<Array<ResolversTypes['WeightStatistic']>, ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type WeightStatisticResolvers<ContextType = any, ParentType extends ResolversParentTypes['WeightStatistic'] = ResolversParentTypes['WeightStatistic']> = {
  date?: Resolver<ResolversTypes['Date'], ParentType, ContextType>;
  weightKg?: Resolver<ResolversTypes['Float'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type Resolvers<ContextType = any> = {
  Affiliate?: AffiliateResolvers<ContextType>;
  AffiliateAuthResponse?: AffiliateAuthResponseResolvers<ContextType>;
  AffiliateConversion?: AffiliateConversionResolvers<ContextType>;
  AffiliateDTO?: AffiliateDtoResolvers<ContextType>;
  AffiliateStats?: AffiliateStatsResolvers<ContextType>;
  AuthResponse?: AuthResponseResolvers<ContextType>;
  BarcodedFood?: BarcodedFoodResolvers<ContextType>;
  ChatMessage?: ChatMessageResolvers<ContextType>;
  CoachChat?: CoachChatResolvers<ContextType>;
  ConversionStatus?: ConversionStatusResolvers<ContextType>;
  DailyLimitations?: DailyLimitationsResolvers<ContextType>;
  DailyNormAndLeft?: DailyNormAndLeftResolvers<ContextType>;
  DailyNotifications?: DailyNotificationsResolvers<ContextType>;
  DailyRecommendations?: DailyRecommendationsResolvers<ContextType>;
  DailyRecommendationsDto?: DailyRecommendationsDtoResolvers<ContextType>;
  Date?: GraphQLScalarType;
  DateTime?: GraphQLScalarType;
  DayStatistic?: DayStatisticResolvers<ContextType>;
  FirstUsedFeatureInfo?: FirstUsedFeatureInfoResolvers<ContextType>;
  GetChatMessagesResponse?: GetChatMessagesResponseResolvers<ContextType>;
  GetCoachChatsResponse?: GetCoachChatsResponseResolvers<ContextType>;
  GetHomeStatisticByDayResponse?: GetHomeStatisticByDayResponseResolvers<ContextType>;
  GetStatisticsByDateRangeResponse?: GetStatisticsByDateRangeResponseResolvers<ContextType>;
  Ingredient?: IngredientResolvers<ContextType>;
  LastNotificationsSentAt?: LastNotificationsSentAtResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  NewCaloriesRecommendationsDto?: NewCaloriesRecommendationsDtoResolvers<ContextType>;
  Notification?: NotificationResolvers<ContextType>;
  NotificationWithTime?: NotificationWithTimeResolvers<ContextType>;
  OnboardingCompletion?: OnboardingCompletionResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  RegisteredActivity?: RegisteredActivityResolvers<ContextType>;
  Review?: ReviewResolvers<ContextType>;
  ScannedFood?: ScannedFoodResolvers<ContextType>;
  Source?: SourceResolvers<ContextType>;
  Subscription?: SubscriptionResolvers<ContextType>;
  User?: UserResolvers<ContextType>;
  UserDTO?: UserDtoResolvers<ContextType>;
  UserInfo?: UserInfoResolvers<ContextType>;
  WaterTrackerRecord?: WaterTrackerRecordResolvers<ContextType>;
  WaterTrackerSettings?: WaterTrackerSettingsResolvers<ContextType>;
  WeightDynamic?: WeightDynamicResolvers<ContextType>;
  WeightStatistic?: WeightStatisticResolvers<ContextType>;
};

export type DirectiveResolvers<ContextType = any> = {
  constraint?: ConstraintDirectiveResolver<any, any, ContextType>;
};

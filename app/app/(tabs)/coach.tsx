import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { useState, useRef } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import { options } from "@/const/coach";
import SideSheet from "@/components/coach/SideSheet";
import CoachOption from "@/components/coach/CoachOption";
import CoachBackground from "@/components/coach/CoachBackground";
import Tooltip from "@/components/Tooltip";
import MealPlanDaysModal from "@/components/coach/MealPlanDaysModal";
import { OptionEnum } from "@/types/coach";
import CoachHeader from "@/components/coach/CoachHeader";
import CoachInput from "@/components/coach/CoachInput";
import { ChatMessage } from "@/components/chat/ChatMessage";
import { ChatMessageType } from "@/api/createChatMessage";
import { t } from "@/const/translations";
import { useCoachSideSheet } from "@/hooks/useCoachSideSheet";
import { useCoachOptions } from "@/hooks/useCoachOptions";
import { useMealPlanFlow } from "@/hooks/useMealPlanFlow";
import { useCoachChat } from "@/hooks/useCoachChat";
import { useCoachImages } from "@/hooks/useCoachImages";
import { useTypingDots } from "@/hooks/useTypingDots";
import { getInitialPromptForOption } from "@/utils/coach";

export default function CoachScreen() {
  const {
    shouldRenderSideSheet,
    backdropStyle,
    sideSheetStyle,
    isSideSheetVisible,
    openSideSheet,
    closeSideSheet,
  } = useCoachSideSheet();

  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);

  const { expandedId, setExpandedId, toggleOption, radius, backgroundColor } =
    useCoachOptions();
  const images = useCoachImages();

  const mealPlanFlow = useMealPlanFlow(null);
  const { currentFeature, setCurrentFeature, message, setMessage, ...chat } =
    useCoachChat(
      {
        mealPlanStep: mealPlanFlow.mealPlanStep,
        firstAnswer: mealPlanFlow.firstAnswer,
        selectedMealPlanDays: mealPlanFlow.selectedMealPlanDays,
      },
      mealPlanFlow.resetAfterSend,
      () => {
        mealPlanFlow.setPromptText(null);
        mealPlanFlow.setAdditionalText(null);
      },
      () => images.selectedImages.map((img) => img.url),
      () => setMessage(""),
      images.reset,
      images.handleDismissTooltip
    );

  const typingDots = useTypingDots(chat.isAiTyping);

  const [showMealPlanDaysModal, setShowMealPlanDaysModal] = useState(false);

  const handleStartPress = (type: OptionEnum) => {
    if (chat.isInitializingChat || chat.isSending || chat.isAiTyping) return;

    chat.setIsInitializingChat(true);
    chat.handleOpenNewChat();
    setCurrentFeature(type);
    images.reset();
    setMessage("");
    mealPlanFlow.reset();

    const config = getInitialPromptForOption(type);
    mealPlanFlow.setPromptText(config.promptText);
    mealPlanFlow.setAdditionalText(config.additionalText);

    if (config.showMealPlanDaysModal) {
      setShowMealPlanDaysModal(true);
    }
    if (config.showAttachTooltip) {
      images.showAttachTooltip(config.tooltipText ?? "");
    }

    chat.setIsInitializingChat(false);
  };

  const handleOpenNewChat = () => {
    chat.handleOpenNewChat();
    images.reset();
    setExpandedId(null);
    mealPlanFlow.reset();
    setMessage("");
  };

  const handleChatSelect = async (
    selectedChatId: string,
    selectedMessages: ChatMessageType[],
    paginationInfo?: { hasMore: boolean; nextOffset: number }
  ) => {
    await chat.handleChatSelect(
      selectedChatId,
      selectedMessages,
      paginationInfo
    );
    images.reset();
    mealPlanFlow.reset();
    setExpandedId(null);
  };

  const handleNext = () => {
    const consumed = mealPlanFlow.handleNext(message);
    if (consumed) setMessage("");
  };

  const showEmptyState = !currentFeature && chat.messages.length === 0;
  const showMessages = currentFeature || chat.messages.length > 0;

  console.log("chat.chatId", chat.chatId);

  return (
    <>
      <CoachBackground radius={radius} backgroundColor={backgroundColor} />

      <View style={styles.gradient}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
        >
          <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
            <CoachHeader
              isVisibleNewChat={!showEmptyState}
              isSideSheetVisible={isSideSheetVisible}
              openSideSheet={openSideSheet}
              handleOpenNewChat={handleOpenNewChat}
            />
            {showEmptyState && (
              <ScrollView
                ref={scrollViewRef}
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="always"
                nestedScrollEnabled={true}
                scrollEnabled={true}
              >
                <View style={styles.optionsContainer}>
                  {options.map((option, index) => {
                    const isExpanded = expandedId === option.id;

                    return (
                      <CoachOption
                        key={option.id}
                        isExpanded={isExpanded}
                        option={option}
                        toggleOption={toggleOption}
                        onStartPress={handleStartPress}
                      />
                    );
                  })}
                </View>
              </ScrollView>
            )}

            {showMessages && (
              <FlatList
                ref={chat.flatListRef}
                data={chat.messages}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => <ChatMessage message={item} />}
                contentContainerStyle={styles.messagesContainer}
                keyboardShouldPersistTaps="handled"
                onScrollBeginDrag={Keyboard.dismiss}
                onScroll={chat.handleScroll}
                scrollEventThrottle={400}
                maintainVisibleContentPosition={{
                  minIndexForVisible: 0,
                }}
                ListHeaderComponent={() => (
                  <>
                    {chat.loadingMoreMessages && (
                      <View style={styles.loadingMoreContainer}>
                        <ActivityIndicator
                          size="small"
                          color={Colors.primary}
                        />
                        <Text style={styles.loadingMoreText}>
                          {t("loadingMoreMessages") || "Loading..."}
                        </Text>
                      </View>
                    )}
                  </>
                )}
                ListFooterComponent={() => (
                  <>
                    {chat.isAiTyping && (
                      <View style={styles.typingIndicator}>
                        <Text style={styles.typingText}>
                          {t("coachIsTyping")}
                          {typingDots}
                        </Text>
                      </View>
                    )}
                    {chat.error && (
                      <View style={styles.typingIndicator}>
                        <Text style={styles.errorText}>{chat.error}</Text>
                      </View>
                    )}
                  </>
                )}
                onContentSizeChange={() => {
                  if (!chat.loadingMoreMessages) {
                    chat.flatListRef.current?.scrollToEnd({ animated: true });
                  }
                }}
              />
            )}

            <CoachInput
              promptText={mealPlanFlow.promptText}
              additionalText={mealPlanFlow.additionalText}
              message={message}
              isAiTyping={chat.isAiTyping}
              isSending={chat.isSending}
              setMessage={setMessage}
              handleSend={chat.handleSend}
              handleNext={
                currentFeature === OptionEnum.CREATE_MEAL_PLAN &&
                mealPlanFlow.mealPlanStep === "first"
                  ? handleNext
                  : undefined
              }
              attachButtonRef={images.attachButtonRef}
              onAttachPress={images.handleAttachImage}
              selectedImages={images.selectedImages}
              onRemoveImage={images.handleRemoveImage}
              isUploadingImages={images.isUploadingImages}
              isSecondStepOptional={
                currentFeature === OptionEnum.CREATE_MEAL_PLAN &&
                mealPlanFlow.mealPlanStep === "second"
              }
            />
          </SafeAreaView>
        </KeyboardAvoidingView>
      </View>

      <SideSheet
        chatId={chat.chatId}
        isVisible={shouldRenderSideSheet}
        backdropStyle={backdropStyle}
        sideSheetStyle={sideSheetStyle}
        closeSideSheet={closeSideSheet}
        onChatSelect={handleChatSelect}
      />

      {images.attachButtonLayout && images.tooltipText && (
        <Tooltip
          text={images.tooltipText}
          visible={images.showTooltip}
          onDismiss={images.handleDismissTooltip}
          position="top"
          targetLayout={images.attachButtonLayout}
          offset={Platform.OS === "android" ? 20 : 10}
          variant={images.tooltipVariant}
        />
      )}

      <MealPlanDaysModal
        visible={showMealPlanDaysModal}
        onClose={(selectedDays) => {
          if (!selectedDays) {
            setCurrentFeature(null);
          }
          setShowMealPlanDaysModal(false);
        }}
        onSelectDays={(days) => {
          mealPlanFlow.handleSelectMealPlanDays(days);
          setMessage("");
          images.reset();
          if (days) {
            chat.handleOpenNewChat();
            setCurrentFeature(OptionEnum.CREATE_MEAL_PLAN);
          }
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
    paddingBottom: 115,
    backgroundColor: "transparent",
  },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingTop: 12,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  optionsContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  messagesContainer: {
    paddingTop: 16,
  },
  loadingMoreContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 8,
  },
  loadingMoreText: {
    fontSize: 14,
    color: Colors.darkGray,
  },
  typingIndicator: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  typingText: {
    fontSize: 14,
    color: Colors.darkGray,
    fontStyle: "italic",
  },
  errorText: {
    fontSize: 14,
    color: Colors.error,
    fontStyle: "italic",
  },
});

import { useState, useRef, useCallback, useEffect } from "react";
import { Keyboard, NativeSyntheticEvent, NativeScrollEvent } from "react-native";
import { FlatList } from "react-native";
import {
  ChatMessageType,
  createChatMesageMutation,
} from "@/api/createChatMessage";
import { getChatMessagesQuery } from "@/api/getChatMessages";
import { useLocale } from "@/contexts/LocaleContext";
import { useUserStore } from "@/store/useUserStore";
import { t } from "@/const/translations";
import { OptionEnum } from "@/types/coach";
import { buildMealPlanMessage } from "@/utils/coach";

type BuildTextToSendParams = {
  message: string;
  currentFeature: OptionEnum | null;
  mealPlanStep: "first" | "second" | null;
  firstAnswer: string;
  selectedMealPlanDays: number | null;
};

function buildTextToSend({
  message,
  currentFeature,
  mealPlanStep,
  firstAnswer,
  selectedMealPlanDays,
}: BuildTextToSendParams): string {
  let textToSend = message.trim();

  if (
    currentFeature === OptionEnum.CREATE_MEAL_PLAN &&
    mealPlanStep === "second" &&
    firstAnswer
  ) {
    textToSend = buildMealPlanMessage({
      firstAnswer,
      secondStepText: textToSend,
      selectedMealPlanDays,
    });
  }

  return textToSend;
}

export function useCoachChat(
  mealPlanState: {
    mealPlanStep: "first" | "second" | null;
    firstAnswer: string;
    selectedMealPlanDays: number | null;
  },
  mealPlanResetAfterSend: () => void,
  clearPromptsAfterSend: () => void,
  getSelectedImageUrls: () => string[],
  clearMessage: () => void,
  clearImages: () => void,
  dismissTooltip: () => void
) {
  const { locale } = useLocale();
  const flatListRef = useRef<FlatList>(null);

  const [message, setMessage] = useState("");
  const [chatId, setChatId] = useState<string | null>(null);
  const [hasStartedChat, setHasStartedChat] = useState(false);
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [messagesOffset, setMessagesOffset] = useState(0);
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const [loadingMoreMessages, setLoadingMoreMessages] = useState(false);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [currentFeature, setCurrentFeature] = useState<OptionEnum | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [isInitializingChat, setIsInitializingChat] = useState(false);

  const loadMoreMessages = useCallback(async () => {
    if (!chatId || !hasMoreMessages || loadingMoreMessages) return;

    setLoadingMoreMessages(true);
    try {
      const response = await getChatMessagesQuery({
        input: {
          limit: 50,
          offset: messagesOffset,
          chatId,
        },
      });

      if (response?.data?.getChatMessages) {
        const {
          messages: newMessages,
          nextOffset,
          hasMore,
        } = response.data.getChatMessages;

        if (newMessages.length > 0) {
          const sorted = newMessages.sort(
            (a, b) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
          setMessages((prev) => [...sorted, ...prev]);
          setMessagesOffset(nextOffset);
          setHasMoreMessages(hasMore);
        } else {
          setHasMoreMessages(false);
        }
      }
    } catch (e) {
      console.error("Error loading more messages:", e);
    } finally {
      setLoadingMoreMessages(false);
    }
  }, [chatId, hasMoreMessages, loadingMoreMessages, messagesOffset]);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const scrollY = event.nativeEvent.contentOffset.y;
      if (scrollY < 200 && hasMoreMessages && !loadingMoreMessages) {
        loadMoreMessages();
      }
    },
    [hasMoreMessages, loadingMoreMessages, loadMoreMessages]
  );

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSend = async () => {
    if (isAiTyping || isSending) return;

    Keyboard.dismiss();

    const textToSend = buildTextToSend({
      message,
      currentFeature,
      mealPlanStep: mealPlanState.mealPlanStep,
      firstAnswer: mealPlanState.firstAnswer,
      selectedMealPlanDays: mealPlanState.selectedMealPlanDays,
    });
    const imageUrls = getSelectedImageUrls();

    dismissTooltip();

    clearPromptsAfterSend();
    if (currentFeature === OptionEnum.CREATE_MEAL_PLAN) {
      mealPlanResetAfterSend();
    }

    if (!textToSend && imageUrls.length === 0) return;

    setIsSending(true);
    const isFirstMessage = chatId === null;

    const newMessage: ChatMessageType = {
      id: `msg-${Date.now()}-${Math.random()}`,
      userId: useUserStore.getState().user?.id || "user-1",
      chatId,
      from: "USER",
      feature: isFirstMessage ? currentFeature : null,
      text: textToSend || null,
      fileUrl: null,
      imageUrls: imageUrls.length > 0 ? imageUrls : null,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMessage]);
    setMessage("");
    clearMessage();
    clearImages();
    setIsAiTyping(true);

    try {
      const response = await createChatMesageMutation({
        input: {
          chatId,
          text: textToSend || undefined,
          feature: isFirstMessage ? currentFeature : undefined,
          language: locale,
          createdAt: new Date().toISOString(),
          imageUrls: imageUrls.length > 0 ? imageUrls : null,
        },
      });

      if (response.error?.message) {
        setError(response.error.message);
        return;
      }

      const serverMessage = response.data?.createChatMessage;
      setHasStartedChat(true);

      if (!chatId && serverMessage?.chatId) {
        setChatId(serverMessage.chatId);
      }

      if (serverMessage) {
        setMessages((prev) => [
          ...prev.filter((m) => !m.id.startsWith("temp-")),
          serverMessage,
        ]);
      }
    } catch (err) {
      console.error("error while creating message", err);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === newMessage.id
            ? { ...m, text: t("messageFailed") + (m.text || "") }
            : m
        )
      );
    } finally {
      setIsAiTyping(false);
      setIsSending(false);
    }
  };

  const handleOpenNewChat = useCallback(() => {
    setChatId(null);
    setCurrentFeature(null);
    setMessages([]);
    setMessagesOffset(0);
    setHasMoreMessages(false);
    setError(null);
  }, []);

  const handleChatSelect = useCallback(
    async (
      selectedChatId: string,
      selectedMessages: ChatMessageType[],
      paginationInfo?: { hasMore: boolean; nextOffset: number }
    ) => {
      if (isLoadingChat) return;

      setIsLoadingChat(true);
      try {
        setChatId(selectedChatId);
        setMessages(selectedMessages);

        if (paginationInfo) {
          setMessagesOffset(paginationInfo.nextOffset);
          setHasMoreMessages(paginationInfo.hasMore);
        } else {
          setMessagesOffset(0);
          setHasMoreMessages(false);
        }

        if (selectedMessages.length > 0 && selectedMessages[0].feature) {
          setCurrentFeature(selectedMessages[0].feature);
        } else {
          setCurrentFeature(null);
        }

        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      } catch (e) {
        console.error("Error in handleChatSelect:", e);
      } finally {
        setIsLoadingChat(false);
      }
    },
    [isLoadingChat]
  );

  return {
    message,
    setMessage,
    chatId,
    hasStartedChat,
    messages,
    hasMoreMessages,
    loadingMoreMessages,
    isAiTyping,
    isSending,
    currentFeature,
    setCurrentFeature,
    error,
    isLoadingChat,
    isInitializingChat,
    setIsInitializingChat,
    flatListRef,
    handleSend,
    loadMoreMessages,
    handleScroll,
    handleOpenNewChat,
    handleChatSelect,
  };
}
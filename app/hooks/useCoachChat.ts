import { useState, useRef, useCallback, useEffect } from "react";
import {
  Keyboard,
  type FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import {
  type ChatMessageType,
  createChatMesageMutation,
} from "@/api/createChatMessage";
import { getChatMessagesQuery } from "@/api/getChatMessages";
import { useLocale } from "@/contexts/LocaleContext";
import { useUserStore } from "@/store/useUserStore";
import { t } from "@/const/translations";
import { OptionEnum } from "@/types/coach";
import {
  buildCoachMessageText,
  sortCoachMessages,
  type MealPlanDraft,
} from "@/utils/coach/coachMessages";

type CoachChatOptions = {
  mealPlan: MealPlanDraft;
  resetMealPlan: () => void;
  clearPrompts: () => void;
  getSelectedImageUrls: () => string[];
  clearImages: () => void;
  dismissTooltip: () => void;
};

export function useCoachChat({
  mealPlan,
  resetMealPlan,
  clearPrompts,
  getSelectedImageUrls,
  clearImages,
  dismissTooltip,
}: CoachChatOptions) {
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
          const sorted = sortCoachMessages(newMessages);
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

    const textToSend = buildCoachMessageText(message, currentFeature, mealPlan);
    const imageUrls = getSelectedImageUrls();

    dismissTooltip();

    clearPrompts();
    if (currentFeature === OptionEnum.CREATE_MEAL_PLAN) {
      resetMealPlan();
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
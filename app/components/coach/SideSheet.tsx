import { Dimensions, StyleSheet, ActivityIndicator } from "react-native";
import { ScrollView } from "react-native";
import { View } from "react-native";
import { Pressable } from "react-native";
import Animated from "react-native-reanimated";
import { useState, useEffect, useCallback } from "react";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import Text from "../Text";
import Colors from "@/constants/colors";
import Close from "@/assets/icons/close.svg";
import { t } from "@/const/translations";
import { getCoachChatsQuery, ChatType } from "@/api/getCoachChats";
import { getChatMessagesQuery } from "@/api/getChatMessages";
import { ChatMessageType } from "@/api/createChatMessage";
import { matchChatDateGroup } from "@/utils/matchChatDateGroup";
import { ChatDateGroup } from "@/types/coach";
import { LIMIT, MESSAGES_LIMIT } from "@/const/coach";

type Props = {
  chatId: string | null;
  isVisible: boolean;
  backdropStyle: {
    opacity: number;
  };
  sideSheetStyle: {
    transform: {
      translateX: number;
    }[];
  };
  closeSideSheet: () => void;
  onChatSelect?: (
    chatId: string,
    messages: ChatMessageType[],
    paginationInfo?: { hasMore: boolean; nextOffset: number }
  ) => void;
};

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function SideSheet({
  chatId,
  isVisible,
  backdropStyle,
  sideSheetStyle,
  closeSideSheet,
  onChatSelect,
}: Props) {
  const insets = useSafeAreaInsets();

  const [allChats, setAllChats] = useState<ChatType[]>([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState<string | null>(null);

  const todayChats = allChats.filter((chat) =>
    matchChatDateGroup(chat.createdAt, ChatDateGroup.TODAY)
  );

  const yesterdayChats = allChats.filter((chat) =>
    matchChatDateGroup(chat.createdAt, ChatDateGroup.YESTERDAY)
  );

  const thisWeekChats = allChats.filter((chat) =>
    matchChatDateGroup(chat.createdAt, ChatDateGroup.THIS_WEEK)
  );

  const lastWeekChats = allChats.filter((chat) =>
    matchChatDateGroup(chat.createdAt, ChatDateGroup.LAST_WEEK)
  );

  const earlierChats = allChats.filter((chat) =>
    matchChatDateGroup(chat.createdAt, ChatDateGroup.EARLIER)
  );

  const loadChats = useCallback(
    async (isInitial = false) => {
      if (loading || (!hasMore && !isInitial)) return;

      setLoading(true);
      try {
        const response = await getCoachChatsQuery({
          input: {
            limit: LIMIT,
            offset: isInitial ? 0 : offset,
          },
        });

        if (response?.data?.getCoachChats) {
          const {
            chats,
            nextOffset,
            hasMore: more,
          } = response.data.getCoachChats;

          if (isInitial) {
            setAllChats(chats);
            setOffset(nextOffset);
            setHasMore(more);
          } else {
            setAllChats((prev) => [...prev, ...chats]);
            setOffset(nextOffset);
            setHasMore(more);
          }
        }
      } catch (error) {
        console.error("Error fetching coach chats:", error);
      } finally {
        setLoading(false);
      }
    },
    [offset, hasMore, loading]
  );

  useEffect(() => {
    if (isVisible) {
      setAllChats([]);
      setOffset(0);
      setHasMore(true);
      setLoading(false);
      loadChats(true);
    }
  }, [isVisible]);

  const handleChatPress = useCallback(
    async (chat: ChatType) => {
      console.log("chat", chat);
      if (!onChatSelect) return;

      if (loadingMessages === chat.id) return;

      setLoadingMessages(chat.id);
      try {
        const response = await getChatMessagesQuery({
          input: {
            limit: MESSAGES_LIMIT,
            offset: 0,
            chatId: chat.id,
          },
        });

        console.log("response from handleChatPress", response);

        if (response?.data?.getChatMessages) {
          const { messages, nextOffset, hasMore } =
            response.data.getChatMessages;

          const sortedMessages = messages.sort(
            (a, b) =>
              new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );

          onChatSelect(chat.id, sortedMessages, {
            hasMore,
            nextOffset,
          });
          closeSideSheet();
        }
      } catch (error) {
        console.error("Error fetching chat messages:", error);
      } finally {
        setLoadingMessages(null);
      }
    },
    [onChatSelect, closeSideSheet]
  );

  if (!isVisible) return null;

  return (
    <>
      <Animated.View
        style={[styles.backdrop, backdropStyle]}
        pointerEvents={isVisible ? "auto" : "none"}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={closeSideSheet} />
      </Animated.View>
      <Animated.View
        style={[styles.sideSheet, sideSheetStyle, { paddingTop: insets.top }]}
      >
        <SafeAreaView style={styles.sideSheetContent}>
          <Pressable
            style={styles.sideSheetCloseButton}
            onPress={closeSideSheet}
          >
            <Close />
          </Pressable>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sideSheetScrollContent}
          >
            <View style={styles.historySection}>
              <Text style={styles.sectionTitle}>{t("sideSheetToday")}</Text>
              <View style={styles.historyItemsContainer}>
                {todayChats.length === 0 && !loading ? (
                  <Text style={styles.emptyText}>{t("noChatsToday")}</Text>
                ) : (
                  todayChats.map((chat) => {
                    const isActiveChat = chat.id === chatId;

                    return (
                      <Pressable
                        key={chat.id}
                        style={[
                          styles.historyItem,
                          isActiveChat && styles.historyItemHighlighted,
                        ]}
                        onPress={() => handleChatPress(chat)}
                        disabled={loadingMessages === chat.id}
                      >
                        {loadingMessages === chat.id ? (
                          <ActivityIndicator
                            size="small"
                            color={Colors.primary}
                            style={{ marginRight: 8 }}
                          />
                        ) : null}
                        <Text
                          style={[
                            styles.historyItemText,
                            isActiveChat && styles.historyItemTextHighlighted,
                          ]}
                        >
                          {chat.title}
                        </Text>
                      </Pressable>
                    );
                  })
                )}
              </View>
            </View>

            <View style={styles.historySection}>
              <Text style={styles.sectionTitle}>{t("sideSheetYesterday")}</Text>
              <View style={styles.historyItemsContainer}>
                {yesterdayChats.length === 0 && !loading ? (
                  <Text style={styles.emptyText}>{t("noChatsYesterday")}</Text>
                ) : (
                  yesterdayChats.map((chat) => {
                    const isActiveChat = chat.id === chatId;

                    return (
                      <Pressable
                        key={chat.id}
                        style={[
                          styles.historyItem,
                          isActiveChat && styles.historyItemHighlighted,
                        ]}
                        onPress={() => handleChatPress(chat)}
                        disabled={loadingMessages === chat.id}
                      >
                        {loadingMessages === chat.id ? (
                          <ActivityIndicator
                            size="small"
                            color={Colors.primary}
                            style={{ marginRight: 8 }}
                          />
                        ) : null}
                        <Text
                          style={[
                            styles.historyItemText,
                            isActiveChat && styles.historyItemTextHighlighted,
                          ]}
                        >
                          {chat.title}
                        </Text>
                      </Pressable>
                    );
                  })
                )}
              </View>
            </View>
            <View style={styles.historySection}>
              <Text style={styles.sectionTitle}>{t("thisWeek")}</Text>
              <View style={styles.historyItemsContainer}>
                {thisWeekChats.length === 0 && !loading ? (
                  <Text style={styles.emptyText}>{t("noChatsThisWeek")}</Text>
                ) : (
                  thisWeekChats.map((chat) => {
                    const isActiveChat = chat.id === chatId;
                    return (
                      <Pressable
                        key={chat.id}
                        style={[
                          styles.historyItem,
                          isActiveChat && styles.historyItemHighlighted,
                        ]}
                        onPress={() => handleChatPress(chat)}
                        disabled={loadingMessages === chat.id}
                      >
                        {loadingMessages === chat.id ? (
                          <ActivityIndicator
                            size="small"
                            color={Colors.primary}
                            style={{ marginRight: 8 }}
                          />
                        ) : null}
                        <Text
                          style={[
                            styles.historyItemText,
                            isActiveChat && styles.historyItemTextHighlighted,
                          ]}
                        >
                          {chat.title}
                        </Text>
                      </Pressable>
                    );
                  })
                )}
              </View>
            </View>

            <View style={styles.historySection}>
              <Text style={styles.sectionTitle}>{t("lastWeek")}</Text>
              <View style={styles.historyItemsContainer}>
                {lastWeekChats.length === 0 && !loading ? (
                  <Text style={styles.emptyText}>{t("noChatsLastWeek")}</Text>
                ) : (
                  lastWeekChats.map((chat) => {
                    const isActiveChat = chat.id === chatId;

                    return (
                      <Pressable
                        key={chat.id}
                        style={[
                          styles.historyItem,
                          isActiveChat && styles.historyItemHighlighted,
                        ]}
                        onPress={() => handleChatPress(chat)}
                        disabled={loadingMessages === chat.id}
                      >
                        {loadingMessages === chat.id ? (
                          <ActivityIndicator
                            size="small"
                            color={Colors.primary}
                            style={{ marginRight: 8 }}
                          />
                        ) : null}
                        <Text
                          style={[
                            styles.historyItemText,
                            isActiveChat && styles.historyItemTextHighlighted,
                          ]}
                        >
                          {chat.title}
                        </Text>
                      </Pressable>
                    );
                  })
                )}
              </View>
            </View>

            <View style={styles.historySection}>
              <Text style={styles.sectionTitle}>{t("sideSheetEarlier")}</Text>
              <View style={styles.historyItemsContainer}>
                {earlierChats.length === 0 && !loading ? (
                  <Text style={styles.emptyText}>{t("noChatsEarlier")}</Text>
                ) : (
                  earlierChats.map((chat) => {
                    const isActiveChat = chat.id === chatId;

                    return (
                      <Pressable
                        key={chat.id}
                        style={[
                          styles.historyItem,
                          isActiveChat && styles.historyItemHighlighted,
                        ]}
                        onPress={() => handleChatPress(chat)}
                        disabled={loadingMessages === chat.id}
                      >
                        {loadingMessages === chat.id ? (
                          <ActivityIndicator
                            size="small"
                            color={Colors.primary}
                            style={{ marginRight: 8 }}
                          />
                        ) : null}
                        <Text
                          style={[
                            styles.historyItemText,
                            isActiveChat && styles.historyItemTextHighlighted,
                          ]}
                        >
                          {chat.title}
                        </Text>
                      </Pressable>
                    );
                  })
                )}
              </View>
            </View>

            {hasMore && (
              <View style={styles.loadMoreContainer}>
                {loading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color={Colors.primary} />
                  </View>
                ) : (
                  <Pressable
                    style={styles.loadMoreButton}
                    onPress={() => loadChats(false)}
                  >
                    <Text style={styles.loadMoreText}>{t("loadMore")}</Text>
                  </Pressable>
                )}
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    zIndex: 9999,
    elevation: 9999,
  },
  sideSheet: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: SCREEN_WIDTH,
    backgroundColor: Colors.white,
    zIndex: 10000,
    elevation: 10000,
  },
  sideSheetContent: {
    flex: 1,
    paddingTop: 16,
  },
  sideSheetCloseButton: {
    position: "absolute",
    top: 20,
    right: 16,
    zIndex: 1001,
  },
  sideSheetScrollContent: {
    padding: 20,
  },
  historySection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: "#1E1E1E80",
    marginBottom: 8,
  },
  historyItemsContainer: {},
  historyItem: {
    padding: 12,
    borderRadius: 16,
    backgroundColor: Colors.white,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  historyItemHighlighted: {
    borderColor: "#14B47F",
    borderWidth: 1,
    borderRadius: 16,
    shadowColor: "#14B47F",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 20,
  },
  historyItemText: {
    fontSize: 16,
    fontWeight: "400",
    color: Colors.text,
  },
  historyItemTextHighlighted: {},
  emptyText: {
    fontSize: 14,
    color: "#1E1E1E80",
    fontStyle: "italic",
    padding: 12,
  },
  loadingContainer: {
    padding: 12,
    alignItems: "center",
  },
  loadMoreContainer: {
    marginTop: 20,
    alignItems: "center",
  },
  loadMoreButton: {
    padding: 12,
    alignItems: "center",
  },
  loadMoreText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: "500",
  },
});

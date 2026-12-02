import { Image, Linking, Modal, Pressable, StyleSheet, View } from "react-native";
import Text from "../Text";
import { ChatMessageType } from "@/api/createChatMessage";
import { useEffect, useState } from "react";
import { t } from "@/const/translations";
import { Check, Copy } from "lucide-react-native";
import colors from "@/constants/colors";
import { renderMarkdown } from "@/utils/markdownSettings";
import { parseMarkdown } from "@/utils/parseCoachMarkdown";
import * as Clipboard from "expo-clipboard";

type Props = {
  message: ChatMessageType;
};

export const ChatMessage = ({ message }: Props) => {
  const isUser = message.from === "USER";
  const text = message?.text?.trim() || "";
  const markdownNodes = parseMarkdown(text);

  const [isCopied, setIsCopied] = useState(false);
  const [isRecommendationsModalVisible, setIsRecommendationsModalVisible] =
    useState(false);

  const recommendationSources = [
    {
      title: t("worldHealthOrganization"),
      url: "https://www.who.int",
    },
    {
      title: t("usdaMyPlate"),
      url: "https://www.myplate.gov",
    },
    {
      title: t("harvardNutritionSource"),
      url: "https://nutritionsource.hsph.harvard.edu",
    },
    {
      title: t("efsa"),
      url: "https://www.efsa.europa.eu",
    },
  ];

  useEffect(() => {
    if (isCopied) {
      const timer = setTimeout(() => {
        setIsCopied(false);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [isCopied]);

  const convertMarkdownToPlainText = (text: string): string => {
    const nodes = parseMarkdown(text);
    let result = "";

    const stripInlineFormatting = (text: string): string => {
      return text.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\*(.*?)\*/g, "$1");
    };

    nodes.forEach((node) => {
      switch (node.type) {
        case "header1":
          result += stripInlineFormatting(node.content || "") + "\n\n";
          break;
        case "header2":
          result += stripInlineFormatting(node.content || "") + "\n\n";
          break;
        case "header3":
          result += stripInlineFormatting(node.content || "") + "\n\n";
          break;
        case "table":
          if (node.tableData) {
            node.tableData.forEach((row, rowIndex) => {
              result +=
                row.map((cell) => stripInlineFormatting(cell)).join(" | ") +
                "\n";
              if (rowIndex === 0) {
                result += row.map(() => "---").join(" | ") + "\n";
              }
            });
            result += "\n";
          }
          break;
        case "bulletList":
          if (node.listItems) {
            node.listItems.forEach((item) => {
              result += "• " + stripInlineFormatting(item) + "\n";
            });
            result += "\n";
          }
          break;
        case "numberedList":
          if (node.listItems) {
            node.listItems.forEach((item, itemIndex) => {
              result += `${itemIndex + 1}. ${stripInlineFormatting(item)}\n`;
            });
            result += "\n";
          }
          break;
        case "lineBreak":
          result += "\n";
          break;
        case "text":
          result += stripInlineFormatting(node.content || "") + "\n";
          break;
      }
    });

    return result.trim();
  };

  const handleCopy = async () => {
    if (text) {
      const plainText = convertMarkdownToPlainText(text);
      await Clipboard.setStringAsync(plainText);
      setIsCopied(true);
    }
  };

  return (
    <View
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.aiContainer,
      ]}
    >
      {!isUser && <Text style={styles.aiName}>{t("helperName")}</Text>}

      <View
        style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}
      >
        {text && (
          <View style={styles.markdownContainer}>
            {renderMarkdown(markdownNodes, styles.text, message.feature)}
          </View>
        )}

        {message?.imageUrls?.length! > 0 ? (
          <View style={[styles.images, text && { marginTop: 8 }]}>
            {message.imageUrls?.map((url: string) => (
              <Image key={url} source={{ uri: url }} style={styles.image} />
            ))}
          </View>
        ) : null}

        {!isUser && (
          <Pressable
            style={styles.recommendationsButton}
            onPress={() => setIsRecommendationsModalVisible(true)}
          >
            <Text style={styles.recommendationsButtonText}>
              {t("howRecommendationsWork")}
            </Text>
          </Pressable>
        )}

        {!isUser && (
          <Pressable
            style={{
              flexDirection: "row",
              gap: 5,
              alignItems: "center",
              justifyContent: "flex-end",
            }}
            onPress={handleCopy}
          >
            {isCopied ? (
              <>
                <Check color={colors.darkGray} width={18} height={18} />
                <Text style={{ fontSize: 12, color: colors.darkGray }}>
                  {t("copied")}
                </Text>
              </>
            ) : (
              <Copy color={colors.darkGray} width={18} height={18} />
            )}
          </Pressable>
        )}
      </View>

      <Modal
        visible={isRecommendationsModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsRecommendationsModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setIsRecommendationsModalVisible(false)}
        >
          <Pressable style={styles.modalContent} onPress={() => {}}>
            <Text style={styles.modalTitle}>{t("howRecommendationsWork")}</Text>
            <Text style={styles.modalBody}>{t("recommendationsInfoText")}</Text>

            <View style={styles.sourcesList}>
              {recommendationSources.map((source) => (
                <Pressable
                  key={source.url}
                  onPress={() => Linking.openURL(source.url)}
                  style={styles.sourceItem}
                >
                  <Text style={styles.sourceText}>• {source.title}</Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              style={styles.closeButton}
              onPress={() => setIsRecommendationsModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>{t("done")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
    paddingHorizontal: 16,
  },
  userContainer: {
    alignItems: "flex-end",
  },
  aiContainer: {
    alignItems: "flex-start",
  },
  bubble: {
    maxWidth: "85%",
    borderRadius: 16,
    padding: 12,
  },
  userBubble: {
    backgroundColor: "#6FE3B4",
  },
  aiBubble: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.secondaryBorder,
  },
  aiName: {
    fontSize: 12,
    color: colors.darkGray,
    marginBottom: 4,
  },
  markdownContainer: {
    flexDirection: "column",
  },
  text: {
    fontSize: 15,
    color: colors.text,
    lineHeight: 22,
    marginBottom: 2,
  },
  images: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  image: {
    width: 120,
    height: 80,
    borderRadius: 8,
  },
  sourceItem: {
    paddingVertical: 2,
  },
  sourceText: {
    fontSize: 14,
    color: colors.primary,
    textDecorationLine: "underline",
  },
  recommendationsButton: {
    marginTop: 8,
    alignSelf: "flex-start",
    paddingVertical: 6,
  },
  recommendationsButtonText: {
    fontSize: 13,
    color: colors.primary,
    textDecorationLine: "underline",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalContent: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.secondaryBorder,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  modalBody: {
    fontSize: 14,
    color: colors.darkGray,
    lineHeight: 20,
  },
  sourcesList: {
    marginTop: 12,
    gap: 8,
  },
  closeButton: {
    marginTop: 14,
    alignSelf: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.lightGray,
  },
  closeButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
});

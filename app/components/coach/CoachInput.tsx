import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  Image,
  ActivityIndicator,
  Platform,
} from "react-native";
import { RefObject } from "react";
import InputPrompt from "../InputPrompt";
import Text from "../Text";
import { t } from "@/const/translations";
import Colors from "@/constants/colors";
import Attach from "@/assets/icons/attach.svg";
import Send from "@/assets/icons/send.svg";
import { X } from "lucide-react-native";

type CoachInputProps = {
  promptText: string | null;
  additionalText: string | null;
  message: string;
  setMessage: (text: string) => void;
  handleSend: () => void;
  handleNext?: () => void;
  attachButtonRef: RefObject<View | null>;
  onAttachPress: () => void;
  selectedImages: Array<{ uri: string; url: string }>;
  onRemoveImage: (index: number) => void;
  isUploadingImages: boolean;
  attachDisabled?: boolean;
  isAiTyping?: boolean;
  isSending?: boolean;
  isSecondStepOptional?: boolean;
};

export default function CoachInput({
  promptText,
  additionalText,
  message,
  setMessage,
  handleSend,
  handleNext,
  attachButtonRef,
  onAttachPress,
  selectedImages,
  onRemoveImage,
  isUploadingImages,
  attachDisabled,
  isAiTyping,
  isSending,
  isSecondStepOptional,
}: CoachInputProps) {
  const canSend = message.trim() || selectedImages.length > 0;
  const showNextButton = handleNext !== undefined;
  const canProceed = showNextButton
    ? message.trim().length > 0
    : isSecondStepOptional
    ? true
    : canSend;

  return (
    <>
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 6,
        }}
      >
        <View style={styles.inputWrapper}>
          {promptText && (
            <InputPrompt text={promptText} additionalText={additionalText} />
          )}

          <View
            style={[
              styles.inputContainer,
              Platform.OS === "ios" && {
                paddingTop: 10,
              },
              promptText && {
                borderTopColor: Colors.secondaryBorder,
                borderTopWidth: 1,
              },
            ]}
          >
            {selectedImages.length > 0 && (
              <View style={styles.imagesContainer}>
                {selectedImages.map((image, index) => (
                  <View key={index} style={styles.imageCard}>
                    <Image
                      source={{ uri: image.uri }}
                      style={styles.imagePreview}
                    />
                    <Pressable
                      style={styles.closeButton}
                      onPress={() => onRemoveImage(index)}
                    >
                      <View style={styles.closeButtonCircle}>
                        <X width={10} height={10} color={Colors.white} />
                      </View>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
            <TextInput
              style={styles.input}
              placeholder={t("askMe")}
              placeholderTextColor={Colors.darkGray}
              value={message}
              onChangeText={setMessage}
              multiline
            />
            <View style={styles.btns}>
              <View ref={attachButtonRef}>
                <Pressable
                  style={styles.attachButton}
                  onPress={onAttachPress}
                  disabled={
                    attachDisabled ||
                    isUploadingImages ||
                    selectedImages.length >= 10 ||
                    isAiTyping ||
                    isSending
                  }
                >
                  {isUploadingImages ? (
                    <ActivityIndicator size="small" color={Colors.darkGray} />
                  ) : (
                    <>
                      <Attach
                        width={20}
                        height={20}
                        color={attachDisabled ? Colors.gray : Colors.darkGray}
                      />
                    </>
                  )}
                  <Text style={styles.attachText}>{t("attach")}</Text>
                </Pressable>
              </View>
              <Pressable
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                }}
                onPress={showNextButton ? handleNext : handleSend}
                disabled={
                  !canProceed || isAiTyping || isUploadingImages || isSending
                }
              >
                <View
                  style={[
                    styles.sendButton,
                    (!canProceed ||
                      isAiTyping ||
                      isUploadingImages ||
                      isSending) && {
                      backgroundColor: "#EEEEEE",
                    },
                  ]}
                >
                  <Text style={[styles.attachText, { color: Colors.white }]}>
                    {showNextButton ? t("next") : t("send")}
                  </Text>
                  <Send
                    width={20}
                    height={20}
                    color={
                      canProceed &&
                      !isAiTyping &&
                      !isUploadingImages &&
                      !isSending
                        ? Colors.white
                        : Colors.darkGray
                    }
                    strokeWidth={2}
                  />
                </View>
              </Pressable>
            </View>
          </View>
          <Text style={styles.disclaimerText}>{t("notMedical")}</Text>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  inputWrapper: {
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.secondaryBorder,
  },
  inputContainer: {
    flexDirection: "column",
    backgroundColor: Colors.white,
    paddingHorizontal: 12,
    // paddingBottom: 12,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  attachButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.secondaryBorder,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  attachText: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.darkGray,
  },
  input: {
    fontSize: 16,
    fontWeight: "400",
    minHeight: 50,
    textAlignVertical: "top",
  },
  sendButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "black",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 4,
  },
  btns: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  imagesContainer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
    paddingHorizontal: 0,
  },
  imageCard: {
    width: 70,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#000000",
    position: "relative",
  },
  imagePreview: {
    width: "100%",
    height: 70,
    backgroundColor: "#000000",
    resizeMode: "cover",
  },
  closeButton: {
    position: "absolute",
    top: 6,
    right: 6,
    zIndex: 10,
  },
  closeButtonCircle: {
    width: 18,
    height: 18,
    borderRadius: 12,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  imageCardFooter: {
    padding: 12,
    backgroundColor: "#000000",
  },
  imageCardText: {
    fontSize: 14,
    color: "#9CA3AF",
    fontWeight: "400",
  },
  disclaimerText: {
    marginVertical: 8,
    fontSize: 12,
    // lineHeight: 16,
    color: Colors.darkGray,
    textAlign: "center",
    paddingHorizontal: 16,
  },
});

import { useState, useRef } from "react";
import { View, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import uploadFile from "@/api/uploadFile";
import { t } from "@/const/translations";

const MAX_IMAGES = 10;

export function useCoachImages() {
  const [selectedImages, setSelectedImages] = useState<
    Array<{ uri: string; url: string }>
  >([]);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [attachButtonLayout, setAttachButtonLayout] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipText, setTooltipText] = useState<string | null>(null);
  const [tooltipVariant, setTooltipVariant] = useState<"default" | "error">(
    "default"
  );

  const attachButtonRef = useRef<View>(null);

  const showErrorTooltip = (text: string) => {
    if (attachButtonRef.current) {
      attachButtonRef.current.measureInWindow((x, y, width, height) => {
        setAttachButtonLayout({ x: x + 10, y, width, height });
        setTooltipText(text);
        setTooltipVariant("error");
        setShowTooltip(true);
      });
    }
  };

  const showAttachTooltip = (text: string) => {
    if (attachButtonRef.current) {
      attachButtonRef.current.measureInWindow((x, y, width, height) => {
        setAttachButtonLayout({ x: x + 10, y, width, height });
        setTooltipText(text);
        setTooltipVariant("default");
        setShowTooltip(true);
      });
    }
  };

  const handleAttachImage = async () => {
    if (selectedImages.length >= MAX_IMAGES) {
      showErrorTooltip(t("canAttachUpTo10Images"));
      setTimeout(() => setShowTooltip(false), 3000);
      return;
    }

    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert(t("permissionRequired"), t("pleaseAllowAccessToPhotos"));
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 1,
      });

      if (result.canceled) return;

      const remainingSlots = MAX_IMAGES - selectedImages.length;
      const imagesToAdd = result.assets.slice(0, remainingSlots);

      if (imagesToAdd.length === 0) {
        showErrorTooltip(t("canAttachUpTo10Images"));
        setTimeout(() => setShowTooltip(false), 3000);
        return;
      }

      setIsUploadingImages(true);

      const uploadPromises = imagesToAdd.map(async (asset) => {
        const uploadResult = await uploadFile(asset);
        if (uploadResult?.url) {
          return { uri: asset.uri, url: uploadResult.url };
        }
        return null;
      });

      const uploadedImages = (await Promise.all(uploadPromises)).filter(
        (img): img is { uri: string; url: string } => img !== null
      );

      setSelectedImages((prev) => [...prev, ...uploadedImages]);
      setShowTooltip(false);
    } catch (error) {
      console.error("Error selecting/uploading image:", error);
      Alert.alert(t("error"), t("failedToUploadImage"));
    } finally {
      setIsUploadingImages(false);
    }
  };

  const handleRemoveImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDismissTooltip = () => {
    setShowTooltip(false);
  };

  const reset = () => {
    setSelectedImages([]);
    setTooltipText(null);
    setTooltipVariant("default");
    setShowTooltip(false);
  };

  return {
    selectedImages,
    setSelectedImages,
    isUploadingImages,
    attachButtonRef,
    attachButtonLayout,
    showTooltip,
    tooltipText,
    tooltipVariant,
    handleAttachImage,
    handleRemoveImage,
    handleDismissTooltip,
    showAttachTooltip,
    showErrorTooltip,
    reset,
  };
}
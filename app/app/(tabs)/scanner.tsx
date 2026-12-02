import {
  View,
  StyleSheet,
  Pressable,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useState, useEffect, useRef, useCallback } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import {
  ArrowLeft,
  Zap,
  Image as ImageIcon,
  ScanLine,
  Maximize,
} from "lucide-react-native";
import Text from "@/components/Text";
import Colors from "@/constants/colors";
import uploadFile from "@/api/uploadFile";
import { emitWithRetry } from "@/config/socket";
import tokenService from "@/services/token";
import { useProcessingStore } from "@/store/useProcessingStore";
import { t } from "@/const/translations";
import { useLocale } from "@/contexts/LocaleContext";
import { getLanguageNameInEnglish } from "@/utils/languageMapper";
import * as ImagePicker from "expo-image-picker";
import { checkAndRequestReview } from "@/utils/reviewRequest";
import * as ImageManipulator from "expo-image-manipulator";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import SystemSwitcher from "@/components/scanner/SystemSwitcher";
import DescribeScreen from "@/components/scanner/DescribeScreen";
import { getRotationFromExif } from "@/utils/scanner";
import {
  toggleShowFoodComment,
  toggleShowInstructions,
  useHomeDataStore,
} from "@/store/useHomeDataStore";
import FoodComment from "@/components/scanner/FoodComment";
import { getSelectedDate, getTodayIndex } from "@/utils/home";

enum ScanMode {
  SCAN = "scan",
  BARCODE = "barcode",
}
export type SystemMode = "describe" | "photo";

const { todayIndex } = getTodayIndex();


type ScanPhoto = Pick<ImagePicker.ImagePickerAsset, "uri" | "exif">;

async function uploadScanPhoto(photo: ScanPhoto): Promise<string> {
  const rotation = getRotationFromExif(photo.exif?.Orientation ?? 0);
  const actions = rotation ? [{ rotate: rotation }] : [];
  const image = await ImageManipulator.manipulateAsync(photo.uri, actions, {
    compress: 1,
    format: ImageManipulator.SaveFormat.JPEG,
  });
  const result = await uploadFile(image);
  if (!result?.url) throw new Error("Scan upload did not return an image URL");
  return result.url;
}

export default function ScannerScreen() {
  const params = useLocalSearchParams();

  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<ScanMode>(ScanMode.SCAN);
  const [system, setSystem] = useState<SystemMode>("photo");
  const [flashEnabled, setFlashEnabled] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isDescribeLoading, setIsDescribeLoading] = useState(false);
  const [scannedBarcode, setScannedBarcode] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(true);
  const [capturedImage, setCapturedImage] = useState<{
    imageUrl: string;
    createdAt: string;
  } | null>(null);
  const selectedDayIndex = useHomeDataStore((state) => state.selectedDayIndex);

  const cameraRef = useRef<CameraView>(null);
  const { addProcessingItem } = useProcessingStore();
  const { locale } = useLocale();
  const insets = useSafeAreaInsets();

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);

      if (params.mode === "barcode") {
        setMode(ScanMode.BARCODE);
      } else {
        setMode(ScanMode.SCAN);
      }

      return () => {
        setIsFocused(false);
      };
    }, [params.mode])
  );

  useEffect(() => {
    if (!permission) {
      void requestPermission();
    }
  }, [permission, requestPermission]);

  useEffect(() => {
    setScannedBarcode(null);
  }, [mode]);

  const openPhotoComment = async (photo: ScanPhoto) => {
    const imageUrl = await uploadScanPhoto(photo);
    const createdAt = getSelectedDate(selectedDayIndex, todayIndex).toISOString();
    setCapturedImage({ imageUrl, createdAt });
    toggleShowFoodComment(true);
  };

  const handleCaptureUpload = async () => {
    const camera = cameraRef.current;
    if (!camera || isCapturing) return;

    if (mode === ScanMode.BARCODE && !scannedBarcode) {
      Alert.alert(
        t("barcodeNotFound") || "Barcode not found",
        t("pleasePointAtBarcode") || "Point the camera at a barcode to scan it.",
        [{ text: "OK" }]
      );
      return;
    }

    setIsCapturing(true);
    try {
      const photo = await camera.takePictureAsync();
      setFlashEnabled(false);
      await openPhotoComment(photo);
    } catch (error) {
      console.error("Could not capture or upload the scan photo", error);
      setIsCapturing(false);
    }
  };

  const handleSaveComment = async (userComment?: string) => {
    if (!capturedImage) return;

    try {
      const token = await tokenService.get();
      if (!token) return;

      const { imageUrl, createdAt } = capturedImage;
      const barcode = mode === ScanMode.BARCODE ? scannedBarcode : null;
      const payload = {
        token,
        imageUrl,
        createdAt,
        language: getLanguageNameInEnglish(locale),
        userComment,
      };
      const queued = barcode
        ? await emitWithRetry("createBarcodedFood", { ...payload, barcode })
        : await emitWithRetry("createScannedFood", payload);
      if (!queued) return;

      addProcessingItem({
        id: `temp_${Date.now()}`,
        type: barcode ? "barcoded" : "scanned",
        imageUrl,
        createdAt,
      });
      if (barcode) setScannedBarcode(null);
      router.push("/(tabs)/home");
      setTimeout(checkAndRequestReview, 1000);
    } catch (error) {
      console.error("Could not queue the scan", error);
    } finally {
      setIsCapturing(false);
    }
  };

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    setScannedBarcode(data);
  };

  const handlePickImage = async () => {
    if (isCapturing) return;

    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert(t("permissionRequired"), t("pleaseAllowAccessToPhotos"));
        return;
      }

      setFlashEnabled(false);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 1,
      });
      if (result.canceled) return;

      setIsCapturing(true);
      await openPhotoComment(result.assets[0]);
    } catch (error) {
      console.error("Could not select or upload the scan photo", error);
      setIsCapturing(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.container}>
        <Text>{t("requestingCameraPermission")}</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.noAccessContainer}>
          <Text style={styles.noAccessTitle}>{t("noAccessToCamera")}</Text>
          <Text style={styles.noAccessText}>
            {t("pleaseEnableCameraAccess")}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.overlayTop, { paddingBottom: insets.top }]} />

      {system === "photo" && isFocused ? (
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="back"
          enableTorch={flashEnabled}
          barcodeScannerSettings={
            mode === "barcode"
              ? {
                  barcodeTypes: [
                    "qr",
                    "ean13",
                    "ean8",
                    "upc_a",
                    "upc_e",
                    "code128",
                    "code39",
                    "code93",
                    "datamatrix",
                    "pdf417",
                    "itf14",
                    "aztec",
                    "codabar",
                  ],
                }
              : undefined
          }
          onBarcodeScanned={
            mode === "barcode" ? handleBarcodeScanned : undefined
          }
        >
          <SafeAreaView style={styles.overlay}>
            <View style={styles.header}>
              <Pressable
                style={styles.headerButton}
                onPress={() => {
                  setIsCapturing(false);
                  setIsDescribeLoading(false);
                  setFlashEnabled(false);
                  setSystem("photo");
                  router.push("/(tabs)/home");
                }}
              >
                <ArrowLeft size={24} color={Colors.white} />
              </Pressable>
              <Text style={styles.headerTitle}>{t("scanner")}</Text>

              <View style={styles.headerButtons}>
                <Pressable
                  style={{
                    width: 48,
                    height: 48,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  // style={styles.headerButton}
                  onPress={() => {
                    toggleShowInstructions(true);
                  }}
                >
                </Pressable>
              </View>
            </View>

            <View style={styles.instructionsContainer}>
              <Text style={styles.instructions}>
                {mode === "scan"
                  ? t("placeMealInFrame")
                  : t("placeBarcodeInFrame")}
              </Text>
              {mode === "barcode" && scannedBarcode && (
                <View style={styles.barcodeDetectedBadge}>
                  <Text style={styles.barcodeDetectedText}>
                    ✓ {t("barcodeDetected") || "Barcode detected"}:{" "}
                    {scannedBarcode}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.scanFrame}>
              {mode === "scan" ? (
                <>
                  <View style={[styles.corner, styles.cornerTopLeft]} />
                  <View style={[styles.corner, styles.cornerTopRight]} />
                  <View style={[styles.corner, styles.cornerBottomLeft]} />
                  <View style={[styles.corner, styles.cornerBottomRight]} />
                </>
              ) : (
                <>
                  <View style={styles.barcodeFrame}>
                    <View style={styles.barcodeLine} />
                  </View>
                </>
              )}
            </View>

            <View style={styles.modeSwitcher}>
              <Pressable
                style={[
                  styles.modeButton,
                  mode === ScanMode.SCAN && styles.modeButtonActive,
                ]}
                onPress={() => setMode(ScanMode.SCAN)}
              >
                <ScanLine
                  size={20}
                  color={mode === ScanMode.SCAN ? Colors.text : Colors.white}
                />
                <Text
                  style={[
                    styles.modeButtonText,
                    mode === ScanMode.SCAN && styles.modeButtonTextActive,
                  ]}
                >
                  {t("scan")}
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.modeButton,
                  mode === ScanMode.BARCODE && styles.modeButtonActive,
                ]}
                onPress={() => setMode(ScanMode.BARCODE)}
              >
                <Maximize
                  size={20}
                  color={mode === ScanMode.BARCODE ? Colors.text : Colors.white}
                />
                <Text
                  style={[
                    styles.modeButtonText,
                    mode === ScanMode.BARCODE && styles.modeButtonTextActive,
                  ]}
                >
                  {t("barcode")}
                </Text>
              </Pressable>
            </View>

            {/* Capture Button */}
            <View style={styles.captureContainer}>
              <Pressable
                style={styles.headerButton}
                onPress={() => setFlashEnabled(!flashEnabled)}
              >
                <Zap
                  size={24}
                  color={flashEnabled ? Colors.accent : Colors.white}
                  fill={flashEnabled ? Colors.accent : "transparent"}
                />
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.captureButton,
                  pressed && !isCapturing && styles.captureButtonPressed,
                  isCapturing && styles.captureButtonDisabled,
                ]}
                onPress={handleCaptureUpload}
                disabled={isCapturing}
              >
                {isCapturing ? (
                  <ActivityIndicator size="large" color={Colors.success} />
                ) : (
                  <View style={styles.captureButtonInner} />
                )}
              </Pressable>
              <Pressable style={styles.headerButton} onPress={handlePickImage}>
                <ImageIcon size={24} color={Colors.white} />
              </Pressable>
            </View>
          </SafeAreaView>
        </CameraView>
      ) : (
        <DescribeScreen
          setIsLoading={setIsDescribeLoading}
          isLoading={isDescribeLoading}
          onSave={() => {
            setSystem("photo");
          }}
        />
      )}

      <View
        style={[
          styles.overlayBottom,
          {
            paddingTop: 20,
            paddingBottom: insets.bottom,
            alignItems: "center",
            justifyContent: "center",
          },
        ]}
      >
        <SystemSwitcher
          options={["describe", "photo"]}
          labels={[t("describe"), t("photo")]}
          value={system}
          onChange={setSystem}
          isLoading={isCapturing || isDescribeLoading}
        />
      </View>


      <FoodComment handleSave={handleSaveComment} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  camera: {
    flex: 1,
    borderRadius: 24,
  },
  describe: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: "white",
  },
  overlay: {
    flex: 1,
    backgroundColor: "transparent",
  },
  overlayTop: {
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  overlayBottom: {
    // flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.white,
  },
  headerButtons: {
    flexDirection: "row",
    gap: 8,
  },
  instructionsContainer: {
    paddingHorizontal: 32,
    paddingTop: 20,
    alignItems: "center",
  },
  instructions: {
    fontSize: 16,
    color: Colors.white,
    textAlign: "center",
    lineHeight: 24,
  },
  barcodeDetectedBadge: {
    marginTop: 12,
    backgroundColor: Colors.success,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  barcodeDetectedText: {
    fontSize: 14,
    color: Colors.white,
    fontWeight: "600",
  },
  scanFrame: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    marginBottom: 20,
  },
  corner: {
    position: "absolute",
    width: 40,
    height: 40,
    borderColor: Colors.white,
  },
  cornerTopLeft: {
    top: 0,
    left: 35,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 8,
  },
  cornerTopRight: {
    top: 0,
    right: 35,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 8,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 35,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 8,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 35,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 8,
  },
  centerIcon: {
    alignItems: "center",
    gap: 12,
  },
  centerIconEmoji: {
    fontSize: 48,
  },
  centerIconText: {
    fontSize: 15,
    color: Colors.white,
    fontWeight: "500",
  },
  barcodeFrame: {
    width: "100%",
    height: 180,
    borderWidth: 2,
    borderColor: Colors.white,
    borderRadius: 16,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  barcodeLine: {
    position: "absolute",
    width: "90%",
    height: 2,
    backgroundColor: Colors.success,
    shadowColor: Colors.success,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  barcodeIcon: {
    alignItems: "center",
    gap: 8,
  },
  barcodeText: {
    fontSize: 15,
    color: Colors.white,
    fontWeight: "500",
  },
  modeSwitcher: {
    flexDirection: "row",
    marginHorizontal: 32,
    marginBottom: 20,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 16,
    padding: 4,
    gap: 4,
  },
  modeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  modeButtonActive: {
    backgroundColor: Colors.white,
  },
  modeButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.white,
  },
  modeButtonTextActive: {
    color: Colors.text,
  },
  systemSwitcher: {
    flexDirection: "row",
    marginHorizontal: 40,
    marginBottom: 20,
    padding: 4,
    gap: 4,
  },
  systemButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 22,
    gap: 8,
  },
  systemButtonActive: {
    backgroundColor: Colors.white,
  },
  systemButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.white,
  },
  systemButtonTextActive: {
    color: Colors.text,
  },
  captureContainer: {
    alignItems: "center",
    paddingBottom: 15,
    flexDirection: "row",
    justifyContent: "space-evenly",
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(7, 7, 7, 0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  captureButtonPressed: {
    transform: [{ scale: 0.95 }],
  },
  captureButtonDisabled: {
    opacity: 0.7,
  },
  captureButtonInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.white,
  },
  noAccessContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  noAccessTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 12,
  },
  noAccessText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
  },
});

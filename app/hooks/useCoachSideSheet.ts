import { useState, useEffect } from "react";
import { Dimensions } from "react-native";
import {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { useCoachStore } from "@/store/useCoachStore";
import { toggleSideSheet } from "@/store/useCoachStore";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export function useCoachSideSheet() {
  const [shouldRenderSideSheet, setShouldRenderSideSheet] = useState(false);
  const isSideSheetVisible = useCoachStore((state) => state.isSideSheetVisible);

  const translateX = useSharedValue(-SCREEN_WIDTH);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (isSideSheetVisible) {
      setShouldRenderSideSheet(true);
      opacity.value = withTiming(1, { duration: 300 });
      translateX.value = withTiming(0, { duration: 300 });
    } else {
      opacity.value = withTiming(0, { duration: 300 });
      translateX.value = withTiming(-SCREEN_WIDTH, { duration: 300 }, () => {
        runOnJS(setShouldRenderSideSheet)(false);
      });
    }
  }, [isSideSheetVisible]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const sideSheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return {
    shouldRenderSideSheet,
    backdropStyle,
    sideSheetStyle,
    isSideSheetVisible,
    openSideSheet: () => toggleSideSheet(true),
    closeSideSheet: () => toggleSideSheet(false),
  };
}
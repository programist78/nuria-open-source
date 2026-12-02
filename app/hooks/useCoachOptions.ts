import { useState, useEffect } from "react";
import {
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { OptionEnum } from "@/types/coach";

export function useCoachOptions() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const radius = useSharedValue(51);
  const backgroundColor = useSharedValue("#6FE3B4");

  useEffect(() => {
    radius.value = withTiming(expandedId !== null ? 48 : 51, { duration: 300 });
    backgroundColor.value = withTiming(
      expandedId !== null ? "#4DD89F" : "#6FE3B4",
      { duration: 300 }
    );
  }, [expandedId]);

  const toggleOption = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return {
    expandedId,
    setExpandedId,
    toggleOption,
    radius,
    backgroundColor,
  };
}
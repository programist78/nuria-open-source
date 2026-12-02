import { Platform } from "react-native";

export const shadowBoxStyle = (
  offsetX: number = 0,
  offsetY: number = 2,
  blur: number = 8,
  opacity: number = 0.05,
  color: string = "0, 0, 0"
): { boxShadow: string } | undefined => {
  if (Platform.OS !== "android") return undefined;

  return {
    boxShadow: `${offsetX}px ${offsetY}px ${blur}px rgba(${color}, ${opacity})`,
  };
};

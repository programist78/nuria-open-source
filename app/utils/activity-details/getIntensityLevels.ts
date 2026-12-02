import { t } from "@/const/translations";

export const getIntensityLevels = () => [
  { id: "low", name: t("low"), icon: "🌱", enumValue: "LOW" },
  { id: "moderate", name: t("moderate"), icon: "⚡", enumValue: "MODERATE" },
  { id: "high", name: t("high"), icon: "🔥", enumValue: "HIGH" },
  { id: "very_high", name: t("veryHigh"), icon: "💥", enumValue: "VERY_HIGH" },
];
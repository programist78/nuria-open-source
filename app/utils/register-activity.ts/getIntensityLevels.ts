import { t } from "@/const/translations";

export const getIntensityLevels = () => [
  { id: "low", name: t("low"), multiplier: 0.7, enumValue: "LOW" },
  {
    id: "moderate",
    name: t("moderate"),
    multiplier: 1.0,
    enumValue: "MODERATE",
  },
  { id: "high", name: t("high"), multiplier: 1.3, enumValue: "HIGH" },
  {
    id: "very-high",
    name: t("veryHigh"),
    multiplier: 1.6,
    enumValue: "VERY_HIGH",
  },
];

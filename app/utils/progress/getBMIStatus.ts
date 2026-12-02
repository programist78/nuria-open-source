import { t } from "@/const/translations";

export const getBMIStatus = (value: number) => {
  if (value < 18.5) return t("underweight");
  if (value < 25) return t("normalWeight");
  if (value < 30) return t("overweight");
  return t("obese");
};
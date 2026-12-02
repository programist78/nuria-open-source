import { t } from "@/const/translations";

export type BuildMealPlanMessageParams = {
  firstAnswer: string;
  secondStepText: string;
  selectedMealPlanDays: number | null;
};

export function buildMealPlanMessage({
  firstAnswer,
  secondStepText,
  selectedMealPlanDays,
}: BuildMealPlanMessageParams): string {
  const daysPart = selectedMealPlanDays
    ? `${t("mealPlanForDays", { days: selectedMealPlanDays })}.\n\n`
    : "";

  if (secondStepText.trim()) {
    return `${daysPart}${t("typicalDayOfEating")}: ${firstAnswer}\n\n${t(
      "additionalInfoAboutProducts"
    )}: ${secondStepText}`;
  }

  return `${daysPart}${t("typicalDayOfEating")}: ${firstAnswer}`;
}
import { useState } from "react";
import { t } from "@/const/translations";
import { OptionEnum } from "@/types/coach";

export type MealPlanStep = "first" | "second" | null;

export function useMealPlanFlow(currentFeature: OptionEnum | null) {
  const [mealPlanStep, setMealPlanStep] = useState<MealPlanStep>(null);
  const [firstAnswer, setFirstAnswer] = useState("");
  const [selectedMealPlanDays, setSelectedMealPlanDays] = useState<
    number | null
  >(null);
  const [promptText, setPromptText] = useState<string | null>(null);
  const [additionalText, setAdditionalText] = useState<string | null>(null);

  const handleNext = (message: string) => {
    const textToSave = message.trim();
    if (textToSave) {
      setFirstAnswer(textToSave);
      setPromptText(t("attachPhotosForMealPlan"));
      setAdditionalText(t("thisStepIsOptional"));
      setMealPlanStep("second");
      return true;
    }
    return false;
  };

  const handleSelectMealPlanDays = (days: number) => {
    setPromptText(t("describeTypicalDayOfEating"));
    setAdditionalText(null);
    setMealPlanStep("first");
    setFirstAnswer("");
    setSelectedMealPlanDays(days);
  };

  const resetAfterSend = () => {
    setMealPlanStep(null);
    setFirstAnswer("");
    setSelectedMealPlanDays(null);
    setPromptText(null);
    setAdditionalText(null);
  };

  const reset = () => {
    setMealPlanStep(null);
    setFirstAnswer("");
    setSelectedMealPlanDays(null);
    setPromptText(null);
    setAdditionalText(null);
  };

  return {
    mealPlanStep,
    firstAnswer,
    selectedMealPlanDays,
    promptText,
    additionalText,
    setPromptText,
    setAdditionalText,
    handleNext,
    handleSelectMealPlanDays,
    resetAfterSend,
    reset,
  };
}
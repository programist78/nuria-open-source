import type { ChatMessageType } from "@/api/createChatMessage";
import { OptionEnum } from "@/types/coach";
import { buildMealPlanMessage } from "./buildMealPlanMessage";

export type MealPlanDraft = {
  mealPlanStep: "first" | "second" | null;
  firstAnswer: string;
  selectedMealPlanDays: number | null;
};

export function buildCoachMessageText(
  message: string,
  feature: OptionEnum | null,
  mealPlan: MealPlanDraft,
): string {
  const text = message.trim();

  if (
    feature !== OptionEnum.CREATE_MEAL_PLAN ||
    mealPlan.mealPlanStep !== "second" ||
    !mealPlan.firstAnswer
  ) {
    return text;
  }

  return buildMealPlanMessage({
    firstAnswer: mealPlan.firstAnswer,
    secondStepText: text,
    selectedMealPlanDays: mealPlan.selectedMealPlanDays,
  });
}

export function sortCoachMessages(messages: readonly ChatMessageType[]) {
  return [...messages].sort(
    (first, second) =>
      new Date(first.createdAt).getTime() - new Date(second.createdAt).getTime(),
  );
}

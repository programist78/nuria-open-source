import { t } from "@/const/translations";
import { OptionEnum } from "@/types/coach";

export type InitialPromptConfig = {
  promptText: string | null;
  additionalText: string | null;
  tooltipText: string | null;
  tooltipVariant: "default" | "error";
  showMealPlanDaysModal: boolean;
  showAttachTooltip: boolean;
};

const defaultConfig: InitialPromptConfig = {
  promptText: null,
  additionalText: null,
  tooltipText: null,
  tooltipVariant: "default",
  showMealPlanDaysModal: false,
  showAttachTooltip: false,
};

export function getInitialPromptForOption(type: OptionEnum): InitialPromptConfig {
  switch (type) {
    case OptionEnum.CREATE_RECIPE:
      return {
        ...defaultConfig,
        tooltipText: t("attachImageOfFood"),
        tooltipVariant: "default",
        showAttachTooltip: true,
      };
    case OptionEnum.CREATE_MEAL_PLAN:
      return {
        ...defaultConfig,
        showMealPlanDaysModal: true,
      };
    case OptionEnum.CHOOSE_BEST_PRODUCTS:
      return {
        ...defaultConfig,
        promptText: t("attachPhotoOfProducts"),
      };
    case OptionEnum.GET_MEAL_IDEAS:
      return {
        ...defaultConfig,
        tooltipText: t("attachImageFromFridge"),
        tooltipVariant: "default",
        showAttachTooltip: true,
      };
    case OptionEnum.PICK_DINNER:
      return {
        ...defaultConfig,
        promptText: t("whatAreYouInMoodFor"),
        additionalText: t("savoryOrSweet"),
      };
    case OptionEnum.SCAN_FOOD_TOXICITY:
      return {
        ...defaultConfig,
        tooltipText: t("attachImageOfFood"),
        tooltipVariant: "default",
        showAttachTooltip: true,
      };
    case OptionEnum.GET_RESOURCES:
      return {
        ...defaultConfig,
        promptText: t("whatWouldYouLikeToLearn"),
      };
    default:
      return defaultConfig;
  }
}
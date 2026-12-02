import { CoachOptionType, HistoryItem, OptionEnum } from "@/types/coach";

import CreateRecipe from "@/assets/icons/createRecipe.svg";
import CreatePlan from "@/assets/icons/createPlan.svg";
import Choose from "@/assets/icons/choose.svg";
import GetIdeas from "@/assets/icons/getIdeas.svg";
import Pisk from "@/assets/icons/pick.svg";
import Scan from "@/assets/icons/scan.svg";
import Library from "@/assets/icons/library.svg";

export const options: CoachOptionType[] = [
  {
    id: "1",
    title: "coachOption1Title",
    icon: CreateRecipe,
    description: "coachOption1Description",
    type: OptionEnum.CREATE_RECIPE,
  },
  {
    id: "2",
    title: "coachOption2Title",
    icon: CreatePlan,
    description: "coachOption2Description",
    type: OptionEnum.CREATE_MEAL_PLAN,
  },
  {
    id: "3",
    title: "coachOption3Title",
    icon: Choose,
    description: "coachOption3Description",
    type: OptionEnum.CHOOSE_BEST_PRODUCTS,
  },
  {
    id: "4",
    title: "coachOption4Title",
    icon: GetIdeas,
    description: "coachOption4Description",
    type: OptionEnum.GET_MEAL_IDEAS,
  },
  {
    id: "5",
    title: "coachOption5Title",
    icon: Pisk,
    description: "coachOption5Description",
    type: OptionEnum.PICK_DINNER,
  },
  //removed because of apple guidelines
  // {
  //   id: "6",
  //   title: "coachOption6Title",
  //   icon: Scan,
  //   description: "coachOption6Description",
  //   type: OptionEnum.SCAN_FOOD_TOXICITY,
  // },
  {
    id: "7",
    title: "coachOption7Title",
    icon: Library,
    description: "coachOption7Description",
    type: OptionEnum.GET_RESOURCES,
  },
];

export const thisMonthItems: HistoryItem[] = [
  { id: "1", text: "coachHistoryItem1" },
  { id: "2", text: "coachHistoryItem2" },
  { id: "3", text: "coachHistoryItem1" },
  { id: "4", text: "coachHistoryItem4" },
  { id: "5", text: "coachHistoryItem1" },
  { id: "6", text: "coachHistoryItem2" },
];

export const thisWeekItems: HistoryItem[] = [
  {
    id: "1",
    text: "coachHistoryItem1",
    isHighlighted: true,
  },
];

export const LIMIT = 20;
export const MESSAGES_LIMIT = 50;

export enum OptionEnum {
  CREATE_RECIPE = "CREATE_RECIPE",
  CREATE_MEAL_PLAN = "CREATE_MEAL_PLAN",
  CHOOSE_BEST_PRODUCTS = "CHOOSE_BEST_PRODUCTS",
  GET_MEAL_IDEAS = "GET_MEAL_IDEAS",
  PICK_DINNER = "PICK_DINNER",
  SCAN_FOOD_TOXICITY = "SCAN_FOOD_TOXICITY",
  GET_RESOURCES = "GET_RESOURCES",
}

export interface CoachOptionType {
  id: string;
  title: string;
  icon: any;
  description?: string;
  type: OptionEnum;
}

export interface HistoryItem {
  id: string;
  text: string;
  isHighlighted?: boolean;
}

export enum ChatDateGroup {
  TODAY = "TODAY",
  YESTERDAY = "YESTERDAY",
  THIS_WEEK = "THIS_WEEK",
  LAST_WEEK = "LAST_WEEK",
  EARLIER = "EARLIER",
}

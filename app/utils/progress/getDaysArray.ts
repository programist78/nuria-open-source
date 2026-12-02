import { StatisticsByDateRangeType } from "@/api/getStatisticsByDateRange";
import { t } from "@/const/translations";

export const getDaysArray = (
  statisticsData: StatisticsByDateRangeType | null
) => {
  const days = [
    t("sun"),
    t("mon"),
    t("tue"),
    t("wed"),
    t("thu"),
    t("fri"),
    t("sat"),
  ];
  const result = days.map((day) => ({
    day,
    protein: 0,
    carbs: 0,
    fats: 0,
    calories: 0,
  }));

  if (statisticsData?.days) {
    statisticsData.days.forEach((dayStat) => {
      const date = new Date(dayStat.date);
      const dayIndex = date.getDay();
      result[dayIndex] = {
        day: days[dayIndex],
        protein: dayStat.protein,
        carbs: dayStat.carbs,
        fats: dayStat.fats,
        calories: dayStat.calories,
      };
    });
  }

  return result;
};
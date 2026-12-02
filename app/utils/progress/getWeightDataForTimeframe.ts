import type { WeightDynamicType } from "@/api/getWeightDynamic";

export type SelectedTimeframeType = "90days" | "6months" | "1year" | "alltime";

export const getWeightDataForTimeframe = (
  weightDynamic: WeightDynamicType | null,
  selectedTimeframe: SelectedTimeframeType
) => {
  if (
    !weightDynamic?.weightStatistic ||
    weightDynamic.weightStatistic.length === 0
  ) {
    return [];
  }

  const now = new Date();
  let startDate = new Date();

  switch (selectedTimeframe) {
    case "90days":
      startDate.setDate(now.getDate() - 90);
      break;
    case "6months":
      startDate.setMonth(now.getMonth() - 6);
      break;
    case "1year":
      startDate.setFullYear(now.getFullYear() - 1);
      break;
    case "alltime":
      startDate = new Date(0);
      break;
  }

  const filteredData = weightDynamic.weightStatistic
    .filter((stat) => new Date(stat.date) >= startDate)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return filteredData.map((stat) => ({
    date: formatDateForDisplay(stat.date, selectedTimeframe),
    weight: stat.weightKg,
  }));
};

const formatDateForDisplay = (
  dateString: string,
  timeframe: SelectedTimeframeType
): string => {
  const date = new Date(dateString);

  if (timeframe === "90days") {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  } else if (timeframe === "6months" || timeframe === "1year") {
    return date.toLocaleDateString("en-US", { month: "short" });
  } else {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
    });
  }
};

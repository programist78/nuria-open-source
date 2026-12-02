
export const getDateRangeForTimeframe = (
  timeframe: "thisweek" | "lastweek" | "2weeks" | "3weeks"
) => {
  const now = new Date();
  const endDate = new Date(now);
  const startDate = new Date(now);

  const currentDay = now.getDay();
  const startOfThisWeek = new Date(now);
  startOfThisWeek.setDate(now.getDate() - currentDay);
  startOfThisWeek.setHours(0, 0, 0, 0);

  switch (timeframe) {
    case "thisweek":
      startDate.setTime(startOfThisWeek.getTime());
      break;
    case "lastweek":
      startDate.setTime(startOfThisWeek.getTime());
      startDate.setDate(startDate.getDate() - 7);
      endDate.setTime(startOfThisWeek.getTime());
      endDate.setDate(endDate.getDate() - 1);
      break;
    case "2weeks":
      startDate.setTime(startOfThisWeek.getTime());
      startDate.setDate(startDate.getDate() - 14);
      endDate.setTime(startOfThisWeek.getTime());
      endDate.setDate(endDate.getDate() - 8);
      break;
    case "3weeks":
      startDate.setTime(startOfThisWeek.getTime());
      startDate.setDate(startDate.getDate() - 21);
      endDate.setTime(startOfThisWeek.getTime());
      endDate.setDate(endDate.getDate() - 15);
      break;
  }

  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };
};
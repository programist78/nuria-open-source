export const dayNameToKey = (dayName: string): string => {
  const dayMap: { [key: string]: string } = {
    Sun: "sun",
    Mon: "mon",
    Tue: "tue",
    Wed: "wed",
    Thu: "thu",
    Fri: "fri",
    Sat: "sat",
  };
  return dayMap[dayName] || dayName.toLowerCase();
};

export const getTodayIndex = () => {
  const days = [];
  const dates = [];
  const daysBefore = 14;
  const daysAfter = 14;

  for (let i = -daysBefore; i <= daysAfter; i++) {
    const today = new Date();
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
    const translationKey = dayNameToKey(dayName);
    days.push(translationKey);
    dates.push(date.getDate());
  }

  return { days, dates, todayIndex: daysBefore };
};

export const getSelectedDate = (
  selectedDayIndex: number,
  todayIndex: number
): Date => {
  const today = new Date();
  const selectedDate = new Date(today);
  selectedDate.setDate(today.getDate() + (selectedDayIndex - todayIndex));
  return selectedDate;
};

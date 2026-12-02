import { ChatDateGroup } from "@/types/coach";

export const matchChatDateGroup = (
  dateString: string,
  group: ChatDateGroup
): boolean => {
  const date = new Date(dateString);
  const now = new Date();

  const startOfDay = (d: Date) => {
    const copy = new Date(d);
    copy.setHours(0, 0, 0, 0);
    return copy;
  };

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const today = startOfDay(now);

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const startOfThisWeek = new Date(today);
  startOfThisWeek.setDate(today.getDate() - today.getDay());

  const startOfLastWeek = new Date(startOfThisWeek);
  startOfLastWeek.setDate(startOfThisWeek.getDate() - 7);

  const endOfLastWeek = new Date(startOfThisWeek);
  endOfLastWeek.setMilliseconds(-1);

  switch (group) {
    case ChatDateGroup.TODAY:
      return isSameDay(date, today);

    case ChatDateGroup.YESTERDAY:
      return isSameDay(date, yesterday);

    case ChatDateGroup.THIS_WEEK:
      return (
        date >= startOfThisWeek &&
        date < today &&
        !isSameDay(date, yesterday)
      );

    case ChatDateGroup.LAST_WEEK:
      return date >= startOfLastWeek && date <= endOfLastWeek;

    case ChatDateGroup.EARLIER:
      return date < startOfLastWeek;

    default:
      return false;
  }
};

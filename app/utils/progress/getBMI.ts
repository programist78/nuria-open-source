import Colors from "@/constants/colors";

export const getBMIPosition = (value: number) => {
  const min = 15;
  const max = 35;
  return ((value - min) / (max - min)) * 100;
};

export const getBMIColor = (value: number) => {
  if (value < 18.5) return Colors.lightBlue;
  if (value < 25) return Colors.primary;
  if (value < 30) return Colors.lightYellow;
  return Colors.protein;
};

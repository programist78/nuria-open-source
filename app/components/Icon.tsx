import type { FC } from "react";
import type { SvgProps } from "react-native-svg";
import type { IconType } from "@/constants/icons";
import Colors from "@/constants/colors";
import ICONS from "@/constants/icons";

export interface IconPropsType extends Omit<SvgProps, "color"> {
  name: IconType;
  color?: string;
  size?: number;
}

const Icon: FC<IconPropsType> = ({ name, color, size = 24, ...restProps }) => {
  const SvgComponent = ICONS[name];

  if (!SvgComponent) {
    console.warn(`Icon "${name}" not found in ICONS`);
    return null;
  }

  const iconColor = color ?? Colors.text;

  return (
    <SvgComponent
      color={iconColor}
      fill={iconColor}
      width={size}
      height={size}
      {...restProps}
    />
  );
};

export default Icon;


import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

export type TextProps = RNTextProps;

export default function Text(props: TextProps) {
  return <RNText {...props} allowFontScaling={false} />;
}

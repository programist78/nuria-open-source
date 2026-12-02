import { Text as RNText, TextProps as RNTextProps } from 'react-native';

export interface TextProps extends RNTextProps {}

export default function Text(props: TextProps) {
  return <RNText {...props} allowFontScaling={false} />;
}


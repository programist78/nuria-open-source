import { View, StyleSheet } from "react-native";
import Text from "./Text";
import Colors from "@/constants/colors";

interface InputPromptProps {
  text: string;
  additionalText: string | null;
  style?: object;
  textStyle?: object;
}

export default function InputPrompt({
  text,
  additionalText,
  style,
  textStyle,
}: InputPromptProps) {
  return (
    <View style={[styles.banner, style]}>
      <Text style={[styles.bannerText, textStyle]}>{text}</Text>
      {additionalText && <Text style={[styles.addText]}>{additionalText}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: Colors.white,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    alignItems: "center",
  },
  bannerText: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.text,
    textAlign: "center",
    // letterSpacing: 1,
  },
  addText: {
    fontSize: 12,
    fontWeight: "400",
    color: Colors.darkGray,
    textAlign: "center",
  },
});

import { CoachOptionType, OptionEnum } from "@/types/coach";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  TextStyle,
  View,
} from "react-native";
import Animated, { FadeIn, FadeOut, Layout } from "react-native-reanimated";
import Text from "../Text";
import Colors from "@/constants/colors";
import { t } from "@/const/translations";

type Props = {
  isExpanded: boolean;
  option: CoachOptionType;
  toggleOption: (id: string) => void;
  onStartPress: (type: OptionEnum) => void;
};

export default function CoachOption({
  isExpanded,
  option,
  toggleOption,
  onStartPress,
}: Props) {
  const IconComponent = option.icon;

  return (
    <Animated.View
      layout={Layout.springify()}
      style={[styles.optionWrapper, isExpanded && styles.expended]}
    >
      <Pressable
        onPress={() => toggleOption(option.id)}
        style={({ pressed }) => [
          styles.optionCard,
          pressed && styles.optionCardPressed,
        ]}
      >
        <View style={styles.optionCardHeader}>
          <IconComponent width={28} height={28} color={Colors.text} />
          <Text style={[styles.optionText, isExpanded && styles.expendedText]}>
            {t(option.title)}
          </Text>
        </View>
      </Pressable>

      {isExpanded && option.description && (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(150)}
          style={styles.optionDescription}
        >
          <RenderArrowText
            text={t(option.description || "")}
            textStyle={styles.optionDescriptionText}
            arrowStyle={styles.arrow}
          />

          <Pressable
            style={styles.startButton}
            onPress={() => onStartPress(option.type)}
          >
            <Text style={styles.startButtonText}>{t("start")}</Text>
          </Pressable>
        </Animated.View>
      )}
    </Animated.View>
  );
}

type Prop = {
  text: string;
  textStyle: StyleProp<TextStyle>;
  arrowStyle: StyleProp<TextStyle>;
};

export function RenderArrowText({ text, textStyle, arrowStyle }: Prop) {
  if (!text.includes("→")) {
    return <Text style={textStyle}>{text}</Text>;
  }

  const parts = text.split("→");

  return (
    <Text style={textStyle}>
      {parts[0].trim()} <Text style={arrowStyle}>→</Text> {parts[1].trim()}
    </Text>
  );
}

const styles = StyleSheet.create({
  optionWrapper: {
    overflow: "hidden",
  },
  optionCard: {
    flexDirection: "column",
    padding: 12,
    gap: 12,
    borderRadius: 12,
  },
  optionCardPressed: {
    opacity: 0.7,
  },
  optionCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  startButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.secondaryBorder,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
    marginLeft: 36,
  },
  startButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.text,
  },
  optionDescription: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    marginTop: -4,
    gap: 8,
  },
  optionDescriptionText: {
    fontSize: 14,
    fontWeight: "400",
    color: Colors.text,
    lineHeight: 20,
    marginLeft: 36,
  },
  optionText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "400",
    color: Colors.text,
  },
  arrow: {
    color: Colors.primaryBackground,
    fontWeight: "600",
  },
  expended: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.primaryBackground,
    borderRadius: 16,

    shadowColor: Colors.primaryBackground,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 20,
  },
  expendedText: {
    fontSize: 20,
    fontWeight: "600",
    color: Colors.text,
  },
});

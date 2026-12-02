import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Home, TrendingUp, Settings, Plus, MessageCircle } from "lucide-react-native";
import { t } from "@/const/translations";
import { Pressable, View, Platform, TouchableOpacity } from "react-native";
import Colors from "@/constants/colors";
import { StyleSheet } from "react-native";
import Text from "./Text";
import { BlurView } from "expo-blur";
import {
  initialWindowMetrics,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useHomeDataStore } from "@/store/useHomeDataStore";

export default function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const currentRoute = state.routes[state.index].name;
  const insets = useSafeAreaInsets();

  const setAddProductModal = useHomeDataStore(
    (state) => state.setAddProductModal
  );

  const tabs = [
    {
      name: "home",
      label: t("homeScreen"),
      Icon: Home,
    },
    {
      name: "coach",
      label: t("CoachScreen"),
      Icon: MessageCircle,
    },
    {
      name: "add",
      label: t("add"),
      Icon: Plus,
    },
    {
      name: "progress",
      label: t("progressScreen"),
      Icon: TrendingUp,
    },
    {
      name: "settings",
      label: t("settingsScreen"),
      Icon: Settings,
    },
  ];

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <View style={[styles.wrap, { bottom: insets.bottom + 2 }]}>
        <View style={styles.borderWrapper}>
          <BlurView intensity={30} tint="light" style={styles.blur}>
            <View style={styles.inner}>
              {tabs.map(({ name, label, Icon }, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.tab,
                    currentRoute === name && styles.active,
                    name === "add" && {
                      backgroundColor: Colors.text,
                      borderRadius: 999,
                      minWidth: 50,
                      minHeight: 50,
                      alignItems: "center",
                      justifyContent: "center",
                    },
                  ]}
                  onPress={() => {
                    console.log("name menu", name);

                    if (name === "add") {
                      setAddProductModal(true);
                    } else {
                      navigation.navigate(name);
                    }
                  }}
                >
                  <Icon
                    size={24}
                    width={24}
                    height={24}
                    color={
                      name === "add"
                        ? Colors.white
                        : currentRoute === name
                        ? "#14B47F"
                        : Colors.darkGray
                    }

                    // strokeWidth={currentRoute === name ? 2.5 : 2}
                  />
                  {name !== "add" && (
                    <Text
                      style={{
                        color:
                          currentRoute === name ? "#14B47F" : Colors.darkGray,
                        fontSize: 12,
                        fontWeight: "600",
                      }}
                    >
                      {label}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </BlurView>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tab: {
    //   width: 80,
    // height: 80,
    minWidth: 60,
    minHeight: 60,
    // maxWidth: 80,
    // maxHeight: 80,
    flexGrow: 0,
    flexShrink: 0,
    justifyContent: "center",
    // padding: 12,
    flexDirection: "column",
    alignContent: "center",
    alignItems: "center",
  },
  active: {
    // borderWidth: 0.5,
    // borderColor: "rgba(20, 180, 127, 1)",
    borderRadius: 25,
    backgroundColor: "rgba(20, 180, 127, 0.1)",
  },
  wrap: {
    // height: 50,
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",

    // shadowColor: "rgba(73, 73, 197, 0.28)",
    // shadowOffset: { width: 0, height: 0 },
    // shadowOpacity: 1,
    // shadowRadius: 2,
    elevation: 4,
  },
  borderWrapper: {
    flex: 1,
    marginHorizontal: 15,
  },
  blur: {
    flex: 1,
    borderRadius: 25,
    // paddingBottom: 12 + initialWindowMetrics?.insets.bottom!,
    // backgroundColor: "red",
    borderWidth: 1,
    borderColor: "white",
    backgroundColor: "rgba(255,255,255,0.7)",
    overflow: "hidden",
    justifyContent: "center",
  },
  inner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    // paddingHorizontal: 16,
  },
});

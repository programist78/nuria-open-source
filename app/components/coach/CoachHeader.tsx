import { Image, Pressable, StyleSheet, View } from "react-native";
import Menu from "@/assets/images/menu.svg";
import NewChat from "@/assets/icons/newChat.svg";
import Text from "../Text";
import { t } from "@/const/translations";
import colors from "@/constants/colors";

type Props = {
  isVisibleNewChat: boolean;
  isSideSheetVisible: boolean;
  openSideSheet: () => void;
  handleOpenNewChat: () => void;
};

export default function CoachHeader({
  isVisibleNewChat,
  isSideSheetVisible,
  openSideSheet,
  handleOpenNewChat,
}: Props) {
  return (
    <>
      <View style={styles.header}>
        {!isSideSheetVisible && (
          <Pressable style={styles.menuButton} onPress={openSideSheet}>
            <View>
              <Menu style={styles.icon} />
            </View>
          </Pressable>
        )}

        <View style={styles.profileSection}>
          <Image source={require("@/assets/panda2.png")} style={styles.image} />
          <Text style={styles.coachName}>{t("coachTitle")}</Text>
        </View>

        {isVisibleNewChat && (
          <Pressable style={styles.chatButton} onPress={handleOpenNewChat}>
            <View>
              <NewChat style={styles.icon} />
            </View>
          </Pressable>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 0,
  },
  menuButton: {
    position: "absolute",
    top: 30,
    left: 22,
  },
  chatButton: {
    position: "absolute",
    top: 30,
    right: 22,
  },
  profileSection: {
    alignItems: "center",
  },
  coachName: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 16,
  },
  askPersonButton: {
    backgroundColor: colors.secondaryBorder,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.white,
    opacity: 0.5,
  },
  askPersonText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
  },
  image: { width: 55, height: 55, marginBottom: 10 },
  icon: { width: 32, height: 32 },
});

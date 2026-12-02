import { Tabs, usePathname } from "expo-router";
import { ViewStyle } from "react-native";
import CustomTabBar from "@/components/CustomTabBar";
import { useCoachStore } from "@/store/useCoachStore";
import FloatingActionButton from "@/components/FloatingActionButton";
import { useHomeDataStore } from "@/store/useHomeDataStore";
import PhotoInstructionsBottomSheet from "@/components/scanner/PhotoInstructionsBottomSheet";
import RatingModal from "@/components/RatingModal";
import Toast from "react-native-toast-message";
import toastConfig from "@/config/toast";
import UpdateCaloriesModal from "@/components/UpdateCaloriesModal";

export default function TabsLayout() {
  const pathname = usePathname();

  const isSideSheetVisible = useCoachStore((state) => state.isSideSheetVisible);

  const hiddenPaths = [
    "scanner",
    "fix-issue",
    "register-activity",
    "search-food",
    "activity-details",
    "barcoded-details",
    "scan-result",
  ];

  const shouldHide = hiddenPaths.some((path) => pathname.includes(path));

  const hiddenStyle: ViewStyle = {
    display: "none",
  };

  const visibleStyle: ViewStyle = {
    backgroundColor: "transparent",
    borderTopWidth: 0,
    height: 0,
    elevation: 0,
    shadowOpacity: 0,
  };

  const tabBarStyle =
    shouldHide || isSideSheetVisible ? hiddenStyle : visibleStyle;
  const addProductModal = useHomeDataStore((state) => state.addProductModal);
  const setAddProductModal = useHomeDataStore(
    (state) => state.setAddProductModal
  );

  return (
    <>
      <Tabs
        tabBar={
          shouldHide || isSideSheetVisible
            ? undefined
            : (props) => <CustomTabBar {...props} />
        }
        screenOptions={{
          headerShown: false,
          tabBarStyle,
        }}
      >
        <Tabs.Screen name="home" />
        <Tabs.Screen name="progress" />
        <Tabs.Screen name="coach" />
        <Tabs.Screen name="settings" />
        <Tabs.Screen
          name="scanner"
          options={{
            href: null,
            tabBarStyle: { display: "none" },
          }}
        />
        <Tabs.Screen
          name="fix-issue"
          options={{
            href: null,
            tabBarStyle: { display: "none" },
          }}
        />
        <Tabs.Screen
          name="search-food"
          options={{
            href: null,
            tabBarStyle: { display: "none" },
          }}
        />
        <Tabs.Screen
          name="register-activity"
          options={{
            href: null,
            tabBarStyle: { display: "none" },
          }}
        />
      </Tabs>

      <FloatingActionButton
        modalVisible={addProductModal}
        setModalVisible={setAddProductModal}
      />

      {/* <PhotoInstructionsBottomSheet currentStep={0} totalSteps={4} /> */}

      <RatingModal />

      <Toast config={toastConfig} />

      <UpdateCaloriesModal />
    </>
  );
}

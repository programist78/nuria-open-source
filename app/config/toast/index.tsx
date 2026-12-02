import colors from "@/constants/colors";
import { BaseToast, type ToastConfig } from "react-native-toast-message";

const toastConfig: ToastConfig = {
  success: (props) => (
    <BaseToast
      {...props}
      style={{
        borderLeftWidth: 5,
        borderLeftColor: colors.primaryBackground,
        borderRadius: 16,
      }}
      contentContainerStyle={{ paddingHorizontal: 16 }}
      text1Style={{ fontSize: 16, fontWeight: "600" }}
      text2Style={{ fontSize: 14 }}
    />
  ),
  error: (props) => (
    <BaseToast
      {...props}
      style={{
        borderLeftWidth: 0,
        borderRadius: 16,
        backgroundColor: "#f44336",
      }}
      contentContainerStyle={{ paddingHorizontal: 16 }}
      text1Style={{ fontSize: 16, fontWeight: "600", color: "#fff" }}
      text2Style={{ fontSize: 14, color: "#fff" }}
    />
  ),
};

export default toastConfig;

import { useEffect } from "react";
import * as Notifications from "expo-notifications";
import defineNotifications from "@/libs/notifications";
import { type NotificationData, useNotificationStore } from "@/store/useNotificationStore";

export default function NotificationProvider() {
  useEffect(() => {
    let mounted = true;
    const { getPushToken, setLastNotificationData } = useNotificationStore.getState();
    const saveResponse = (response: Notifications.NotificationResponse) => {
      setLastNotificationData(response.notification.request.content.data as NotificationData);
    };

    defineNotifications();
    void getPushToken().then((token) => {
      if (mounted) useNotificationStore.setState({ pushToken: token || null });
    });

    const initialResponse = Notifications.getLastNotificationResponse();
    if (initialResponse) saveResponse(initialResponse);

    const notificationListener = Notifications.addNotificationReceivedListener((notification) => {
      useNotificationStore.setState({ notification });
    });
    const responseListener = Notifications.addNotificationResponseReceivedListener(saveResponse);

    return () => {
      mounted = false;
      notificationListener.remove();
      responseListener.remove();
      useNotificationStore.setState({ pushToken: null, notification: null, error: null });
    };
  }, []);

  return null;
}

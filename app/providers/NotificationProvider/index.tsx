import { type FC, useEffect } from "react";
import * as Notifications from "expo-notifications";
import {
  NotificationData,
  useNotificationStore,
} from "@/store/useNotificationStore";
import defineNotifications from "@/libs/notifications";

const NotificationProvider: FC = () => {
  const pushToken = useNotificationStore((state) => state.pushToken);
  const setPushToken = useNotificationStore.setState;
  const setNotification = useNotificationStore.setState;
  const setError = useNotificationStore.setState;
  const getPushToken = useNotificationStore((state) => state.getPushToken);
  const setLastNotificationData = useNotificationStore(
    (state) => state.setLastNotificationData
  );

  useEffect(() => {
    getPushToken().then((token) => setPushToken({ pushToken: token }));
    defineNotifications();

    // Handle notification that opened the app from closed state
    const response = Notifications.getLastNotificationResponse();
    if (response !== null) {
      const data = response.notification.request.content.data;
      setLastNotificationData(data as NotificationData);

      console.log(
        "🔔 Initial Notification Response (app opened from closed state): ",
        JSON.stringify(response, null, 2)
      );
    }

    const notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log("🔔 Notification Received: ", notification);
        useNotificationStore.setState({ notification });
      }
    );

    const responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const message = JSON.stringify(
          response.notification.request.content.data,
          null,
          2
        );

        const data = response.notification.request.content.data;
        setLastNotificationData(data as NotificationData);

        console.log(
          "🔔 Notification Response: ",
          JSON.stringify(response, null, 2),
          message
        );
      });

    return () => {
      notificationListener.remove();
      responseListener.remove();

      setPushToken({ pushToken: null });
      setNotification({ notification: null });
      setError({ error: null });
    };
  }, []);

  useEffect(() => {
    if (!pushToken) return;

    // changeUserSettingsMutation({
    //   input: {
    //     notifications: {
    //       token: pushToken,
    //     },
    //   },
    // })
  }, [pushToken]);

  return null;
};

export default NotificationProvider;

import { useEffect } from "react";

export function useBrowserNotifications(notifications = []) {
  useEffect(() => {
    if (!("Notification" in window)) {
      return;
    }

    if (Notification.permission === "default") {
      Notification.requestPermission();
    }

    if (Notification.permission !== "granted") {
      return;
    }

    const unread = notifications.find((notification) => !notification.read);
    if (unread) {
      new Notification(unread.title, { body: unread.message });
    }
  }, [notifications]);
}

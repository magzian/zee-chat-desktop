export const canUseBrowserNotifications = () => "Notification" in window;
export const notificationPermission = () => canUseBrowserNotifications() ? Notification.permission : "denied";
export const requestBrowserNotifications = () => canUseBrowserNotifications() ? Notification.requestPermission() : Promise.resolve("denied" as NotificationPermission);
export const showMessageNotification = (title: string, body: string) => { if (notificationPermission() === "granted" && document.visibilityState === "hidden") new Notification(title, { body }); };

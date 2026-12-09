/**
 * Remote FCM Push Notifications are intentionally disabled because this app
 * schedules all daily alerts locally via @capacitor/local-notifications and
 * does not bundle an Android google-services.json file (calling
 * PushNotifications.register() without google-services.json throws an uncaught
 * native IllegalStateException on Android and closes the app at startup).
 */
export const setupPushNotifications = async (): Promise<void> => {
  return;
};

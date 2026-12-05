import { PushNotifications } from '@capacitor/push-notifications';
import { Capacitor } from '@capacitor/core';

export const setupPushNotifications = async () => {
  try {
    if (Capacitor.getPlatform() === 'web') {
      console.log('Push notifications not supported on web platform.');
      return;
    }

    let permStatus;
    try {
      permStatus = await PushNotifications.checkPermissions();
    } catch (e) {
      console.warn('PushNotifications checkPermissions failed:', e);
      return;
    }

    if (permStatus?.receive === 'prompt') {
      try {
        permStatus = await PushNotifications.requestPermissions();
      } catch (e) {
        console.warn('PushNotifications requestPermissions failed:', e);
      }
    }

    if (permStatus?.receive !== 'granted') {
      console.warn('Push notification permission denied or unavailable.');
      return;
    }

    try {
      await PushNotifications.register();
    } catch (e) {
      console.warn('PushNotifications register failed:', e);
      return;
    }

    try {
      await PushNotifications.addListener('registration', token => {
        console.info('Push registration success, token: ' + token.value);
      });

      await PushNotifications.addListener('registrationError', err => {
        console.error('Push registration error: ', err?.error);
      });

      await PushNotifications.addListener('pushNotificationReceived', notification => {
        console.log('Push received: ', notification);
      });

      await PushNotifications.addListener('pushNotificationActionPerformed', notification => {
        console.log('Push action performed: ', notification);
      });
    } catch (e) {
      console.warn('PushNotifications listeners setup failed:', e);
    }
  } catch (err) {
    console.warn('setupPushNotifications unhandled error:', err);
  }
};

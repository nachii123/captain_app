import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// ─── Foreground handler ────────────────────────────────────────────────────
// Must be set before any notification can arrive. Controls behaviour when
// a notification fires while the app is already open in the foreground.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert:  true,
    shouldPlaySound:  true,
    shouldSetBadge:   false,
    shouldShowBanner: true,
    shouldShowList:   true,
  }),
});

// ─── Init (call once at app start) ────────────────────────────────────────
export async function initNotifications(): Promise<void> {
  if (Platform.OS === 'android') {
    // High-importance channel — triggers sound + heads-up notification
    await Notifications.setNotificationChannelAsync('new_orders', {
      name:              'New Orders',
      importance:        Notifications.AndroidImportance.MAX,
      vibrationPattern:  [0, 300, 150, 300],
      sound:             'default',
      enableLights:      true,
      lightColor:        '#8B5CF6',
      enableVibrate:     true,
      showBadge:         true,
    });
  }

  // Request permission — proceed silently if denied (no crash, no alert)
  await Notifications.requestPermissionsAsync();
}

// ─── Trigger a single "new order" notification ─────────────────────────────
export async function notifyNewOrder(
  tableNumber: string,
  itemCount:   number,
  total:       number,
): Promise<void> {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🔔 New Order!',
        body:  `Table ${tableNumber} · ${itemCount} item${itemCount !== 1 ? 's' : ''} · $${total.toFixed(2)}`,
        sound: true,
        ...(Platform.OS === 'android' && { channelId: 'new_orders' }),
      },
      trigger: null, // fire immediately
    });
  } catch {
    // Notification permission denied or device limitation — degrade silently
  }
}

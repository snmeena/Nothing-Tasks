import * as Device from 'expo-device';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';
import { Task, NotificationTiming } from '../types';

// Detect if app is running inside Expo Go client
export const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
  (Constants as any).appOwnership === 'expo';

// Store in-app timers for Expo Go and Web JS fallbacks
const inAppTimers = new Map<string, any>();

// Dynamically require expo-notifications ONLY when NOT in Expo Go client
// This prevents Metro from evaluating expo-notifications module at startup in Expo Go!
let Notifications: any = null;
if (!isExpoGo && Platform.OS !== 'web') {
  try {
    Notifications = require('expo-notifications');
    if (Notifications && Notifications.setNotificationHandler) {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });
    }
  } catch (e) {
    Notifications = null;
  }
}

export const NotificationService = {
  isExpoGoMode(): boolean {
    return isExpoGo;
  },

  async requestPermissions(): Promise<boolean> {
    // In Expo Go, Web, or if Notifications native module is null, bypass native permissions call
    if (isExpoGo || Platform.OS === 'web' || !Notifications) {
      if (Platform.OS === 'web' && typeof window !== 'undefined' && 'Notification' in window) {
        try {
          const perm = await window.Notification.requestPermission();
          return perm === 'granted';
        } catch {
          return true;
        }
      }
      return true; // Silent success in Expo Go
    }

    if (!Device.isDevice) {
      console.log('Must use physical device for push notifications');
    }

    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        return false;
      }

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('task-reminders', {
          name: 'Task Reminders',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#D71921',
        });
      }

      return true;
    } catch (e) {
      console.warn('Error requesting notification permissions:', e);
      return false;
    }
  },

  async scheduleTaskNotification(task: Task, timing: NotificationTiming): Promise<string | null> {
    if (!task.dueDate) return null;

    const dueTime = new Date(task.dueDate).getTime();
    let triggerTime = dueTime;

    switch (timing) {
      case '15min':
        triggerTime = dueTime - 15 * 60 * 1000;
        break;
      case '1hour':
        triggerTime = dueTime - 60 * 60 * 1000;
        break;
      case '1day':
        triggerTime = dueTime - 24 * 60 * 60 * 1000;
        break;
      case 'exact':
      default:
        triggerTime = dueTime;
        break;
    }

    const timeMs = triggerTime - Date.now();
    if (timeMs <= 0) {
      return null;
    }

    // IF RUNNING IN EXPO GO OR WEB OR NOTIFICATIONS IS NULL: Use JS in-app timer fallback!
    if (isExpoGo || Platform.OS === 'web' || !Notifications) {
      const notifId = `go_timer_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

      if (task.notificationId && inAppTimers.has(task.notificationId)) {
        clearTimeout(inAppTimers.get(task.notificationId));
        inAppTimers.delete(task.notificationId);
      }

      if (timeMs < 2147483647) {
        const timerId = setTimeout(() => {
          if (Platform.OS === 'web' && typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted') {
            new window.Notification(`[TASK REMINDER] ${task.title}`, {
              body: 'Upcoming task due soon.',
            });
          }
          inAppTimers.delete(notifId);
        }, timeMs);

        inAppTimers.set(notifId, timerId);
        return notifId;
      }
      return null;
    }

    // STANDALONE APK / DEV CLIENT NATIVE NOTIFICATIONS
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      if (task.notificationId) {
        await this.cancelNotification(task.notificationId);
      }

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: `[TASK REMINDER] ${task.title}`,
          body: 'Upcoming task due soon.',
          data: { taskId: task.id },
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(triggerTime),
        },
      });

      return id;
    } catch (e) {
      console.warn('Notification scheduling error:', e);
      return null;
    }
  },

  async cancelNotification(notificationId: string): Promise<void> {
    if (inAppTimers.has(notificationId)) {
      clearTimeout(inAppTimers.get(notificationId));
      inAppTimers.delete(notificationId);
      return;
    }

    if (isExpoGo || Platform.OS === 'web' || !Notifications) {
      return;
    }

    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (e) {
      console.warn('Failed to cancel notification:', e);
    }
  },

  async sendTestNotification(): Promise<boolean> {
    if (isExpoGo || !Notifications) {
      return true;
    }

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        const perm = await window.Notification.requestPermission();
        if (perm === 'granted') {
          new window.Notification('• NOTHING TASKS', {
            body: 'Local browser notifications are active!',
          });
          return true;
        }
      }
      return false;
    }

    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return false;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: '• NOTHING TASKS',
          body: 'Local notifications are configured and working properly.',
          sound: true,
        },
        trigger: null,
      });
      return true;
    } catch (e) {
      console.warn('Test notification warning:', e);
      return false;
    }
  },
};

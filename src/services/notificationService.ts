import notifee, { TriggerType, AndroidImportance } from '@notifee/react-native';
import { ParsedItem } from '../types';

class NotificationService {
  async requestPermission(): Promise<boolean> {
    try {
      const settings = await notifee.requestPermission();
      return settings.authorizationStatus >= 1;
    } catch (e) {
      console.error('[Notif] Permission error:', e);
      return false;
    }
  }

  async createChannel(): Promise<string> {
    return await notifee.createChannel({
      id: 'sayai-reminders',
      name: 'Say-AI Reminders',
      importance: AndroidImportance.HIGH,
    });
  }

  async scheduleReminder(item: ParsedItem): Promise<string | null> {
    if (item.type !== 'remind' || !item.reminderTime) return null;

    const granted = await this.requestPermission();
    if (!granted) return null;

    const channelId = await this.createChannel();

    try {
      const trigger = {
        type: TriggerType.TIMESTAMP as const,
        timestamp: new Date(item.reminderTime).getTime(),
      };

      const id = await notifee.createTriggerNotification(
        {
          title: item.title,
          body: item.detail,
          android: { channelId, smallIcon: 'ic_launcher' },
          ios: { sound: 'default' },
        },
        trigger,
      );
      return id;
    } catch (e) {
      console.error('[Notif] Schedule failed:', e);
      return null;
    }
  }

  async cancelReminder(id: string): Promise<void> {
    try {
      await notifee.cancelNotification(id);
    } catch (e) {
      console.warn('[Notif] Cancel failed:', e);
    }
  }
}

export const notificationService = new NotificationService();

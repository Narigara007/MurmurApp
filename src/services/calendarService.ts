import RNCalendarEvents from 'react-native-calendar-events';
import { ParsedItem } from '../types';

class CalendarService {
  async requestPermission(): Promise<boolean> {
    try {
      const status = await RNCalendarEvents.requestPermissions();
      return status === 'authorized';
    } catch (e) {
      console.error('[Calendar] Permission error:', e);
      return false;
    }
  }

  async syncEvent(item: ParsedItem): Promise<string | null> {
    if (item.type !== 'event' || !item.startTime) return null;

    const granted = await this.requestPermission();
    if (!granted) return null;

    try {
      const id = await RNCalendarEvents.saveEvent(item.title, {
        startDate: item.startTime,
        endDate: item.endTime || this.addHour(item.startTime),
        notes: item.detail,
        alarms: [{ date: -15 }], // 15 min before
      });
      return id;
    } catch (e) {
      console.error('[Calendar] Save event failed:', e);
      return null;
    }
  }

  private addHour(iso: string): string {
    const d = new Date(iso);
    d.setHours(d.getHours() + 1);
    return d.toISOString();
  }
}

export const calendarService = new CalendarService();

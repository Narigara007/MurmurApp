import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../types';

const TASKS_KEY = '@murmur/tasks';
const ONBOARDING_KEY = '@murmur/onboarded';
const SETTINGS_KEY = '@murmur/settings';
const INIT_KEY = '@murmur/__init__';

export interface AppSettings {
  syncToCalendar: boolean;
  createReminders: boolean;
  hapticFeedback: boolean;
  voiceLocale: string;
  userName: string;
}

export const defaultSettings: AppSettings = {
  syncToCalendar: true,
  createReminders: true,
  hapticFeedback: true,
  voiceLocale: 'en-US',
  userName: 'Friend',
};

// On iOS a fresh install has no AsyncStorage directory. Only a real write
// creates it. We do a write+delete sentinel at startup so the directory
// exists before any user-triggered write can race against it.
let initPromise: Promise<void> | null = null;

async function runInit(): Promise<void> {
  for (let i = 0; i < 5; i++) {
    try {
      await AsyncStorage.setItem(INIT_KEY, '1');
      await AsyncStorage.removeItem(INIT_KEY);
      return; // directory now exists
    } catch {
      await new Promise(r => setTimeout(r, 100 * (i + 1)));
    }
  }
}

// Write with retry — in case a user taps before init resolves
async function safeSet(key: string, value: string): Promise<void> {
  // Wait for init first
  if (initPromise) await initPromise;

  for (let i = 0; i < 4; i++) {
    try {
      await AsyncStorage.setItem(key, value);
      return;
    } catch (e) {
      if (i === 3) throw e;
      await new Promise(r => setTimeout(r, 150 * (i + 1)));
    }
  }
}

export const storage = {
  // Call once at app module load — kicks off directory creation immediately.
  init(): void {
    if (!initPromise) {
      initPromise = runInit();
    }
  },

  async getTasks(): Promise<Task[]> {
    try {
      const json = await AsyncStorage.getItem(TASKS_KEY);
      return json ? JSON.parse(json) : [];
    } catch (e) {
      console.error('[Storage] getTasks failed:', e);
      return [];
    }
  },

  async saveTasks(tasks: Task[]): Promise<void> {
    try {
      await safeSet(TASKS_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error('[Storage] saveTasks failed:', e);
    }
  },

  async addTask(task: Task): Promise<void> {
    const existing = await this.getTasks();
    await this.saveTasks([task, ...existing]);
  },

  async updateTask(id: string, updates: Partial<Task>): Promise<void> {
    const existing = await this.getTasks();
    const updated = existing.map(t => (t.id === id ? { ...t, ...updates } : t));
    await this.saveTasks(updated);
  },

  async deleteTask(id: string): Promise<void> {
    const existing = await this.getTasks();
    await this.saveTasks(existing.filter(t => t.id !== id));
  },

  async hasOnboarded(): Promise<boolean> {
    try {
      const v = await AsyncStorage.getItem(ONBOARDING_KEY);
      return v === 'true';
    } catch {
      return false;
    }
  },

  async setOnboarded(): Promise<void> {
    try {
      await safeSet(ONBOARDING_KEY, 'true');
    } catch (e) {
      console.error('[Storage] setOnboarded failed:', e);
    }
  },

  async getSettings(): Promise<AppSettings> {
    try {
      const json = await AsyncStorage.getItem(SETTINGS_KEY);
      return json ? { ...defaultSettings, ...JSON.parse(json) } : defaultSettings;
    } catch {
      return defaultSettings;
    }
  },

  async saveSettings(settings: AppSettings): Promise<void> {
    try {
      await safeSet(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('[Storage] saveSettings failed:', e);
    }
  },

  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([TASKS_KEY, ONBOARDING_KEY, SETTINGS_KEY]);
      initPromise = null;
    } catch (e) {
      console.error('[Storage] clearAll failed:', e);
    }
  },
};

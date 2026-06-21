export type TaskType = 'todo' | 'event' | 'remind';

export type PillType = 'time' | 'calendar' | 'urgent' | 'reminder';

export interface Pill {
  type: PillType;
  label: string;
}

export interface Task {
  id: string;
  type: TaskType;
  title: string;
  detail?: string;
  dueDate?: string;       // ISO date string
  reminderTime?: string;  // ISO date string
  pills?: Pill[];
  done: boolean;
  createdAt: string;
  source?: 'voice' | 'manual';
  rawTranscript?: string;
  // External system IDs after sync
  calendarEventId?: string;
  notificationId?: string;
}

export interface ParsedItem {
  type: TaskType;
  title: string;
  detail: string;
  dueDate?: string;
  reminderTime?: string;
  startTime?: string;
  endTime?: string;
}

export interface ParseResult {
  items: ParsedItem[];
  rawTranscript: string;
}

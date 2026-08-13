export type PriorityLevel = 'low' | 'medium' | 'high';

export type NotificationTiming = 'exact' | '15min' | '1hour' | '1day';

export interface DailyReminderConfig {
  enabled: boolean;
  time: string; // HH:mm format, e.g. "21:00"
}

export interface NotificationPreference {
  enabled: boolean;
  timing: NotificationTiming;
  taskDueReminders: boolean;
  dailyCheckout: DailyReminderConfig;
  eveningReview: DailyReminderConfig;
  morningPlan: DailyReminderConfig;
  sound: boolean;
  vibrate: boolean;
}

export interface UserProfile {
  name: string;
  imageUri: string | null;
  onboardingCompleted: boolean;
  createdAt: string;
  notificationPreference: NotificationPreference;
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  isDefault?: boolean;
  order?: number;
}

export interface SubCategory {
  id: string;
  categoryId: string;
  name: string;
  order?: number;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  categoryId: string;
  subCategoryId?: string | null;
  completed: boolean;
  pinned?: boolean;
  priority?: PriorityLevel;
  dueDate?: string | null; // ISO string format
  reminderTime?: string | null; // ISO string format
  notificationId?: string | null;
  subtasks?: SubTask[];
  createdAt: string;
  updatedAt: string;
}

export type ViewMode = 'grid' | 'list';

export type FilterStatus = 'all' | 'pending' | 'completed' | 'pinned';

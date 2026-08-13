import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, Category, SubCategory, Task } from '../types';

const STORAGE_KEYS = {
  USER_PROFILE: '@nothing_tasks_user_profile',
  CATEGORIES: '@nothing_tasks_categories',
  SUB_CATEGORIES: '@nothing_tasks_sub_categories',
  TASKS: '@nothing_tasks_tasks',
  VIEW_MODE: '@nothing_tasks_view_mode',
};

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: '',
  imageUri: null,
  onboardingCompleted: false,
  createdAt: new Date().toISOString(),
  notificationPreference: {
    enabled: true,
    timing: 'exact',
    taskDueReminders: true,
    dailyCheckout: { enabled: true, time: '21:00' },
    eveningReview: { enabled: false, time: '20:00' },
    morningPlan: { enabled: true, time: '08:00' },
    sound: true,
    vibrate: true,
  },
};

export const DEFAULT_CATEGORIES: Category[] = [];
export const DEFAULT_SUB_CATEGORIES: SubCategory[] = [];
export const DEFAULT_TASKS: Task[] = [];

export const StorageService = {
  // USER PROFILE
  async getUserProfile(): Promise<UserProfile> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      if (data) {
        return JSON.parse(data);
      }
      return DEFAULT_USER_PROFILE;
    } catch (e) {
      console.error('Failed to get user profile:', e);
      return DEFAULT_USER_PROFILE;
    }
  },

  async saveUserProfile(profile: UserProfile): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
    } catch (e) {
      console.error('Failed to save user profile:', e);
    }
  },

  // CATEGORIES
  async getCategories(): Promise<Category[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES);
      if (data) {
        return JSON.parse(data);
      }
      return [];
    } catch (e) {
      console.error('Failed to get categories:', e);
      return [];
    }
  },

  async saveCategories(categories: Category[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    } catch (e) {
      console.error('Failed to save categories:', e);
    }
  },

  // SUB CATEGORIES
  async getSubCategories(): Promise<SubCategory[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SUB_CATEGORIES);
      if (data) {
        return JSON.parse(data);
      }
      return [];
    } catch (e) {
      console.error('Failed to get subcategories:', e);
      return [];
    }
  },

  async saveSubCategories(subCategories: SubCategory[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SUB_CATEGORIES, JSON.stringify(subCategories));
    } catch (e) {
      console.error('Failed to save subcategories:', e);
    }
  },

  // TASKS
  async getTasks(): Promise<Task[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.TASKS);
      if (data) {
        return JSON.parse(data);
      }
      return [];
    } catch (e) {
      console.error('Failed to get tasks:', e);
      return [];
    }
  },

  async saveTasks(tasks: Task[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to save tasks:', e);
    }
  },

  // VIEW MODE
  async getViewMode(): Promise<'grid' | 'list'> {
    try {
      const mode = await AsyncStorage.getItem(STORAGE_KEYS.VIEW_MODE);
      return (mode as 'grid' | 'list') || 'grid';
    } catch {
      return 'grid';
    }
  },

  async saveViewMode(mode: 'grid' | 'list'): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.VIEW_MODE, mode);
    } catch (e) {
      console.error('Failed to save view mode:', e);
    }
  },

  // CLEAR ALL DATA
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.CATEGORIES,
        STORAGE_KEYS.SUB_CATEGORIES,
        STORAGE_KEYS.TASKS,
      ]);
    } catch (e) {
      console.error('Failed to clear all data:', e);
    }
  },

  // EXPORT BACKUP JSON
  async exportData(): Promise<string> {
    const profile = await this.getUserProfile();
    const categories = await this.getCategories();
    const subCategories = await this.getSubCategories();
    const tasks = await this.getTasks();

    const backup = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      profile,
      categories,
      subCategories,
      tasks,
    };

    return JSON.stringify(backup, null, 2);
  },
};

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  ScrollView,
  BackHandler,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useFonts, SpaceMono_400Regular } from '@expo-google-fonts/space-mono';

import { UserProfile, Category, SubCategory, Task, ViewMode, NotificationTiming } from './src/types';
import { COLORS, FONTS, BORDER_RADIUS } from './src/theme/theme';
import { StorageService } from './src/services/storage';
import { NotificationService } from './src/services/notifications';

import { AppHeader } from './src/components/AppHeader';
import { SearchBar } from './src/components/SearchBar';
import { CategoryBar } from './src/components/CategoryBar';
import { TaskCard } from './src/components/TaskCard';
import { TaskModal } from './src/components/TaskModal';
import { CategoryModal } from './src/components/CategoryModal';
import { OnboardingModal } from './src/components/OnboardingModal';
import { ProfileModal } from './src/components/ProfileModal';
import { SideDrawer } from './src/components/SideDrawer';
import { ManageCategoriesModal } from './src/components/ManageCategoriesModal';
import { SettingsModal } from './src/components/SettingsModal';
import { NotificationsModal } from './src/components/NotificationsModal';
import { UndoToast } from './src/components/common/UndoToast';
import { NothingBadge } from './src/components/common/NothingBadge';
import { DottedDivider } from './src/components/common/DottedDivider';

export default function App() {
  const [fontsLoaded] = useFonts({
    'SpaceMono-Regular': SpaceMono_400Regular,
  });

  const [loading, setLoading] = useState(true);

  // Core App State
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  
  // Filtering & View State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [completedExpanded, setCompletedExpanded] = useState(false);

  // Modals & Overlay State
  const [onboardingVisible, setOnboardingVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [notificationsPageVisible, setNotificationsPageVisible] = useState(false);
  const [sideDrawerVisible, setSideDrawerVisible] = useState(false);
  const [manageCategoriesVisible, setManageCategoriesVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [taskModalVisible, setTaskModalVisible] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [parentCatForSub, setParentCatForSub] = useState<string | null>(null);

  // Undo Toast State
  const [undoToast, setUndoToast] = useState<{
    visible: boolean;
    task: Task | null;
    message: string;
  }>({
    visible: false,
    task: null,
    message: '',
  });

  // Load initial local data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [profile, cats, subs, tsk, vMode] = await Promise.all([
        StorageService.getUserProfile(),
        StorageService.getCategories(),
        StorageService.getSubCategories(),
        StorageService.getTasks(),
        StorageService.getViewMode(),
      ]);

      setUserProfile(profile);
      setCategories(cats);
      setSubCategories(subs);
      setTasks(tsk);
      setViewMode(vMode);

      if (!profile.onboardingCompleted) {
        setOnboardingVisible(true);
      }
    } catch (e) {
      console.error('Error loading app data:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    NotificationService.requestPermissions();
  }, [loadData]);

  // Handle Android System Back Button for active modals & drawer
  useEffect(() => {
    const onBackPress = () => {
      if (taskModalVisible) {
        setTaskModalVisible(false);
        setTaskToEdit(null);
        return true;
      }
      if (categoryModalVisible) {
        setCategoryModalVisible(false);
        setParentCatForSub(null);
        return true;
      }
      if (profileModalVisible) {
        setProfileModalVisible(false);
        return true;
      }
      if (notificationsPageVisible) {
        setNotificationsPageVisible(false);
        return true;
      }
      if (manageCategoriesVisible) {
        setManageCategoriesVisible(false);
        return true;
      }
      if (settingsVisible) {
        setSettingsVisible(false);
        return true;
      }
      if (sideDrawerVisible) {
        setSideDrawerVisible(false);
        return true;
      }
      return false; // let default back action proceed (exit app if on home screen)
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backHandler.remove();
  }, [
    taskModalVisible,
    categoryModalVisible,
    profileModalVisible,
    notificationsPageVisible,
    manageCategoriesVisible,
    settingsVisible,
    sideDrawerVisible,
  ]);

  // ONBOARDING SAVE
  const handleSaveOnboarding = async (name: string, imageUri: string | null) => {
    if (!userProfile) return;
    const updated: UserProfile = {
      ...userProfile,
      name,
      imageUri,
      onboardingCompleted: true,
    };
    setUserProfile(updated);
    await StorageService.saveUserProfile(updated);
    setOnboardingVisible(false);
  };

  // UPDATE PROFILE
  const handleUpdateProfile = async (updated: UserProfile) => {
    setUserProfile(updated);
    await StorageService.saveUserProfile(updated);
  };

  // CATEGORIES SAVE & UPDATE
  const handleUpdateCategories = async (newCats: Category[]) => {
    setCategories(newCats);
    await StorageService.saveCategories(newCats);
  };

  const handleUpdateSubCategories = async (newSubs: SubCategory[]) => {
    setSubCategories(newSubs);
    await StorageService.saveSubCategories(newSubs);
  };

  // TASK TOGGLE COMPLETE
  const handleToggleComplete = async (taskId: string) => {
    const updatedTasks = tasks.map((t) => {
      if (t.id === taskId) {
        const nextCompleted = !t.completed;
        if (nextCompleted && t.notificationId) {
          NotificationService.cancelNotification(t.notificationId);
        }
        return {
          ...t,
          completed: nextCompleted,
          updatedAt: new Date().toISOString(),
        };
      }
      return t;
    });

    setTasks(updatedTasks);
    await StorageService.saveTasks(updatedTasks);
  };

  // TASK PIN TOGGLE
  const handleTogglePin = async (taskId: string) => {
    const updatedTasks = tasks.map((t) => (t.id === taskId ? { ...t, pinned: !t.pinned } : t));
    setTasks(updatedTasks);
    await StorageService.saveTasks(updatedTasks);
  };

  // TASK DELETE WITH UNDO TOAST
  const handleDeleteTask = async (taskOrId: Task | string) => {
    const taskToDelete = typeof taskOrId === 'string' ? tasks.find((t) => t.id === taskOrId) : taskOrId;
    if (!taskToDelete) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (taskToDelete.notificationId) {
      await NotificationService.cancelNotification(taskToDelete.notificationId);
    }

    const updatedTasks = tasks.filter((t) => t.id !== taskToDelete.id);
    setTasks(updatedTasks);
    await StorageService.saveTasks(updatedTasks);

    setUndoToast({
      visible: true,
      task: taskToDelete,
      message: `DELETED: "${taskToDelete.title.slice(0, 20)}..."`,
    });
  };

  // UNDO DELETE
  const handleUndoDelete = async () => {
    if (!undoToast.task) return;
    const restoredTask = undoToast.task;
    const updatedTasks = [restoredTask, ...tasks];
    setTasks(updatedTasks);
    await StorageService.saveTasks(updatedTasks);
    setUndoToast({ visible: false, task: null, message: '' });
  };

  // CREATE / EDIT TASK SAVE
  const handleSaveTask = async (
    taskData: Partial<Task>,
    reminderTiming: NotificationTiming | null
  ) => {
    let finalTask: Task;
    let notifId: string | null = taskData.notificationId || null;

    if (reminderTiming && taskData.dueDate) {
      const scheduledId = await NotificationService.scheduleTaskNotification(
        taskData as Task,
        reminderTiming
      );
      if (scheduledId) {
        notifId = scheduledId;
      }
    }

    if (taskToEdit) {
      finalTask = { ...taskToEdit, ...taskData, notificationId: notifId } as Task;
      const updatedTasks = tasks.map((t) => (t.id === finalTask.id ? finalTask : t));
      setTasks(updatedTasks);
      await StorageService.saveTasks(updatedTasks);
    } else {
      finalTask = {
        id: `task_${Date.now()}`,
        title: taskData.title || 'Untitled Task',
        categoryId: taskData.categoryId || categories[0]?.id || 'cat_general',
        subCategoryId: taskData.subCategoryId || null,
        completed: false,
        pinned: false,
        dueDate: taskData.dueDate || null,
        notificationId: notifId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const updatedTasks = [finalTask, ...tasks];
      setTasks(updatedTasks);
      await StorageService.saveTasks(updatedTasks);
    }
  };

  // CATEGORY CREATE SAVE
  const handleSaveCategory = async (catName: string) => {
    const newCat: Category = {
      id: `cat_${Date.now()}`,
      name: catName,
      color: COLORS.accentRed,
    };
    const updated = [...categories, newCat];
    setCategories(updated);
    await StorageService.saveCategories(updated);
    setSelectedCategoryId(newCat.id);
  };

  // SUB-CATEGORY CREATE SAVE
  const handleSaveSubCategory = async (subName: string, categoryId: string) => {
    const newSub: SubCategory = {
      id: `sub_${Date.now()}`,
      categoryId,
      name: subName,
    };
    const updated = [...subCategories, newSub];
    setSubCategories(updated);
    await StorageService.saveSubCategories(updated);
    setSelectedCategoryId(categoryId);
    setSelectedSubCategoryId(newSub.id);
  };

  // VIEW MODE TOGGLE
  const handleToggleViewMode = async () => {
    const nextMode = viewMode === 'grid' ? 'list' : 'grid';
    setViewMode(nextMode);
    await StorageService.saveViewMode(nextMode);
  };

  // FILTERED TASKS SPLIT INTO ACTIVE & COMPLETED
  const { activeTasks, completedTasks } = useMemo(() => {
    const filtered = tasks.filter((task) => {
      if (selectedCategoryId && task.categoryId !== selectedCategoryId) {
        return false;
      }
      if (selectedSubCategoryId && task.subCategoryId !== selectedSubCategoryId) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = task.title.toLowerCase().includes(q);
        if (!titleMatch) return false;
      }
      return true;
    }).sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return {
      activeTasks: filtered.filter((t) => !t.completed),
      completedTasks: filtered.filter((t) => t.completed),
    };
  }, [tasks, selectedCategoryId, selectedSubCategoryId, searchQuery]);

  // STATS
  const stats = useMemo(() => {
    return {
      total: tasks.length,
      completed: tasks.filter((t) => t.completed).length,
      categoriesCount: categories.length,
    };
  }, [tasks, categories]);

  if (!fontsLoaded || loading || !userProfile) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={COLORS.accentRed} size="large" />
        <Text style={styles.loadingText}>LOADING WORKSPACE...</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        {/* Header with Hamburger Menu Button on Left, Profile on Right */}
        <AppHeader
          userProfile={userProfile}
          onOpenDrawer={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setSideDrawerVisible(true);
          }}
          onOpenProfile={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setProfileModalVisible(true);
          }}
        />

        {/* Category & Sub-Category Chips */}
        <CategoryBar
          categories={categories}
          subCategories={subCategories}
          selectedCategoryId={selectedCategoryId}
          selectedSubCategoryId={selectedSubCategoryId}
          onSelectCategory={setSelectedCategoryId}
          onSelectSubCategory={setSelectedSubCategoryId}
          onOpenAddCategory={(parentCatId) => {
            setParentCatForSub(parentCatId || null);
            setCategoryModalVisible(true);
          }}
        />

        {/* Search Bar & Grid/List Toggle */}
        <SearchBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          viewMode={viewMode}
          onToggleViewMode={handleToggleViewMode}
        />

        {/* Task Cards Container */}
        <ScrollView style={styles.listWrapper} contentContainerStyle={styles.listContent}>
          {/* Active Tasks Grid / List */}
          {categories.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={[styles.emptyIconCircle, { borderColor: COLORS.accentRed }]}>
                <Feather name="folder-plus" size={32} color={COLORS.accentRedLight} />
              </View>
              <Text style={styles.emptyTitle}>NO CATEGORIES CREATED</Text>
              <Text style={styles.emptySub}>
                Start by creating your first category (e.g., Academics, Work, Personal) to organize your tasks.
              </Text>
              <TouchableOpacity
                style={styles.createCatZeroBtn}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  setCategoryModalVisible(true);
                }}
                activeOpacity={0.8}
              >
                <Feather name="plus" size={16} color={COLORS.textPrimary} style={{ marginRight: 6 }} />
                <Text style={styles.createCatZeroText}>CREATE YOUR FIRST CATEGORY</Text>
              </TouchableOpacity>
            </View>
          ) : activeTasks.length > 0 ? (
            <View style={viewMode === 'grid' ? styles.gridContainer : styles.listContainer}>
              {activeTasks.map((item) => {
                const cat = categories.find((c) => c.id === item.categoryId);
                const sub = subCategories.find((s) => s.id === item.subCategoryId);
                return (
                  <TaskCard
                    key={item.id}
                    task={item}
                    category={cat}
                    subCategory={sub}
                    viewMode={viewMode}
                    onToggleComplete={handleToggleComplete}
                    onTogglePin={handleTogglePin}
                    onEdit={(t) => {
                      setTaskToEdit(t);
                      setTaskModalVisible(true);
                    }}
                    onDelete={handleDeleteTask}
                  />
                );
              })}
            </View>
          ) : completedTasks.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Feather name="file-text" size={32} color={COLORS.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>NO ACTIVE TASKS</Text>
              <Text style={styles.emptySub}>
                {searchQuery
                  ? 'No matching tasks found for your search query.'
                  : 'Tap the + button below to create your first task.'}
              </Text>
            </View>
          ) : null}

          {/* Expandable Completed Tasks Section */}
          {completedTasks.length > 0 ? (
            <View style={styles.completedSection}>
              <DottedDivider marginVertical={14} />

              <TouchableOpacity
                style={styles.completedHeaderBtn}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setCompletedExpanded(!completedExpanded);
                }}
                activeOpacity={0.7}
              >
                <View style={styles.completedHeaderLeft}>
                  <Feather
                    name={completedExpanded ? 'chevron-down' : 'chevron-right'}
                    size={18}
                    color={COLORS.textSecondary}
                  />
                  <Text style={styles.completedHeaderText}>
                    COMPLETED ({completedTasks.length})
                  </Text>
                </View>
                <NothingBadge
                  label={completedExpanded ? 'HIDE' : 'SHOW'}
                  size="sm"
                  variant="subtle"
                />
              </TouchableOpacity>

              {completedExpanded ? (
                <View
                  style={[
                    styles.completedContent,
                    viewMode === 'grid' ? styles.gridContainer : styles.listContainer,
                  ]}
                >
                  {completedTasks.map((item) => {
                    const cat = categories.find((c) => c.id === item.categoryId);
                    const sub = subCategories.find((s) => s.id === item.subCategoryId);
                    return (
                      <TaskCard
                        key={item.id}
                        task={item}
                        category={cat}
                        subCategory={sub}
                        viewMode={viewMode}
                        onToggleComplete={handleToggleComplete}
                        onTogglePin={handleTogglePin}
                        onEdit={(t) => {
                          setTaskToEdit(t);
                          setTaskModalVisible(true);
                        }}
                        onDelete={handleDeleteTask}
                      />
                    );
                  })}
                </View>
              ) : null}
            </View>
          ) : null}
        </ScrollView>

        {/* FAB Button */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            if (categories.length === 0) {
              setCategoryModalVisible(true);
            } else {
              setTaskToEdit(null);
              setTaskModalVisible(true);
            }
          }}
          activeOpacity={0.8}
        >
          <Feather name="plus" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>

        {/* Undo Toast */}
        <UndoToast
          visible={undoToast.visible}
          message={undoToast.message}
          onUndo={handleUndoDelete}
          onDismiss={() => setUndoToast({ visible: false, task: null, message: '' })}
        />

        {/* Side Drawer Navigation Menu */}
        <SideDrawer
          visible={sideDrawerVisible}
          userProfile={userProfile}
          onClose={() => setSideDrawerVisible(false)}
          onSelectOption={(opt) => {
            if (opt === 'profile') {
              setProfileModalVisible(true);
            } else if (opt === 'notifications') {
              setNotificationsPageVisible(true);
            } else if (opt === 'categories') {
              setManageCategoriesVisible(true);
            } else if (opt === 'settings') {
              setSettingsVisible(true);
            }
          }}
        />

        {/* Dedicated Notification Settings Page */}
        <NotificationsModal
          visible={notificationsPageVisible}
          userProfile={userProfile}
          onClose={() => setNotificationsPageVisible(false)}
          onSavePreference={async (updatedPref) => {
            if (!userProfile) return;
            const updated = { ...userProfile, notificationPreference: updatedPref };
            setUserProfile(updated);
            await StorageService.saveUserProfile(updated);
          }}
        />

        {/* Manage Categories & Subcategories Manager Modal */}
        <ManageCategoriesModal
          visible={manageCategoriesVisible}
          categories={categories}
          subCategories={subCategories}
          onClose={() => setManageCategoriesVisible(false)}
          onUpdateCategories={handleUpdateCategories}
          onUpdateSubCategories={handleUpdateSubCategories}
          onOpenAddCategoryModal={(parentCatId) => {
            setParentCatForSub(parentCatId || null);
            setCategoryModalVisible(true);
          }}
        />

        {/* Settings & Updates Modal */}
        <SettingsModal
          visible={settingsVisible}
          onClose={() => setSettingsVisible(false)}
        />

        {/* First-Time Onboarding Modal */}
        <OnboardingModal
          visible={onboardingVisible}
          onSave={handleSaveOnboarding}
        />

        {/* Profile Settings Modal */}
        <ProfileModal
          visible={profileModalVisible}
          userProfile={userProfile}
          stats={stats}
          onClose={() => setProfileModalVisible(false)}
          onUpdateProfile={handleUpdateProfile}
          onRefreshData={loadData}
        />

        {/* Add/Edit Task Modal */}
        <TaskModal
          visible={taskModalVisible}
          taskToEdit={taskToEdit}
          categories={categories}
          subCategories={subCategories}
          defaultCategoryId={selectedCategoryId}
          defaultSubCategoryId={selectedSubCategoryId}
          onClose={() => {
            setTaskModalVisible(false);
            setTaskToEdit(null);
          }}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
          onOpenAddCategory={(parentCatId) => {
            setParentCatForSub(parentCatId || null);
            setCategoryModalVisible(true);
          }}
        />

        {/* Add Category / Sub-Category Modal */}
        <CategoryModal
          visible={categoryModalVisible}
          categories={categories}
          parentCategoryId={parentCatForSub}
          onClose={() => {
            setCategoryModalVisible(false);
            setParentCatForSub(null);
          }}
          onSaveCategory={handleSaveCategory}
          onSaveSubCategory={handleSaveSubCategory}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    letterSpacing: 1.5,
    color: COLORS.textSecondary,
    marginTop: 14,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listWrapper: {
    flex: 1,
    paddingHorizontal: 20,
  },
  listContent: {
    paddingBottom: 90,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  listContainer: {
    flexDirection: 'column',
  },
  emptyContainer: {
    paddingTop: 60,
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorderLight,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: COLORS.surface,
  },
  emptyTitle: {
    fontFamily: FONTS.mono,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  emptySub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  completedSection: {
    marginTop: 8,
  },
  completedHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: 12,
  },
  completedHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  completedHeaderText: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: COLORS.textPrimary,
    marginLeft: 8,
  },
  completedContent: {
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.accentRed,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: COLORS.accentRed,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  createCatZeroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accentRed,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    marginTop: 18,
  },
  createCatZeroText: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.textPrimary,
  },
});

import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Task, Category, SubCategory, NotificationTiming } from '../types';
import { COLORS, FONTS, BORDER_RADIUS } from '../theme/theme';
import { NothingBadge } from './common/NothingBadge';
import { NothingButton } from './common/NothingButton';
import { DottedDivider } from './common/DottedDivider';
import { NothingDatePickerModal } from './common/NothingDatePickerModal';

interface TaskModalProps {
  visible: boolean;
  taskToEdit: Task | null;
  categories: Category[];
  subCategories: SubCategory[];
  defaultCategoryId?: string | null;
  defaultSubCategoryId?: string | null;
  onClose: () => void;
  onSave: (taskData: Partial<Task>, reminderTiming: NotificationTiming | null) => void;
  onDelete?: (taskId: string) => void;
  onOpenAddCategory: (parentCategoryId?: string) => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  visible,
  taskToEdit,
  categories,
  subCategories,
  defaultCategoryId,
  defaultSubCategoryId,
  onClose,
  onSave,
  onDelete,
  onOpenAddCategory,
}) => {
  const [title, setTitle] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState<string | null>(null);

  const [hasDueDate, setHasDueDate] = useState(false);
  const [dueDateDays, setDueDateDays] = useState<number | null>(1); // null = custom date chosen
  const [customDate, setCustomDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [reminderTiming, setReminderTiming] = useState<NotificationTiming | null>('exact');

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setSelectedCategoryId(taskToEdit.categoryId);
      setSelectedSubCategoryId(taskToEdit.subCategoryId || null);
      setHasDueDate(!!taskToEdit.dueDate);
      if (taskToEdit.dueDate) {
        setCustomDate(new Date(taskToEdit.dueDate));
        setDueDateDays(null);
      } else {
        setCustomDate(null);
        setDueDateDays(1);
      }
    } else {
      // Create new task defaults
      setTitle('');
      const initialCat = defaultCategoryId || categories[0]?.id || '';
      setSelectedCategoryId(initialCat);
      setSelectedSubCategoryId(defaultSubCategoryId || null);
      setHasDueDate(false);
      setDueDateDays(1);
      setCustomDate(null);
    }
  }, [taskToEdit, visible, defaultCategoryId, defaultSubCategoryId, categories]);

  // Sub-categories corresponding to current selected category
  const filteredSubCategories = subCategories.filter((s) => s.categoryId === selectedCategoryId);

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Required Field', 'Please enter a task title.');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    let computedDueDate: string | null = null;
    if (hasDueDate) {
      if (customDate) {
        computedDueDate = customDate.toISOString();
      } else if (dueDateDays !== null) {
        const d = new Date();
        d.setDate(d.getDate() + dueDateDays);
        d.setHours(18, 0, 0, 0); // Default to 6:00 PM
        computedDueDate = d.toISOString();
      }
    }

    const taskData: Partial<Task> = {
      id: taskToEdit ? taskToEdit.id : `task_${Date.now()}`,
      title: title.trim(),
      categoryId: selectedCategoryId || categories[0]?.id || 'cat_general',
      subCategoryId: selectedSubCategoryId,
      completed: taskToEdit ? taskToEdit.completed : false,
      pinned: taskToEdit ? taskToEdit.pinned : false,
      dueDate: computedDueDate,
      updatedAt: new Date().toISOString(),
      createdAt: taskToEdit ? taskToEdit.createdAt : new Date().toISOString(),
    };

    onSave(taskData, reminderTiming);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
            <Feather name="x" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {taskToEdit ? 'EDIT TASK' : 'CREATE NEW TASK'}
          </Text>
          <TouchableOpacity onPress={handleSave} style={styles.saveHeaderBtn} activeOpacity={0.7}>
            <Text style={styles.saveHeaderText}>SAVE</Text>
          </TouchableOpacity>
        </View>

        <DottedDivider marginVertical={0} />

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          {/* Title Field */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>TASK TITLE</Text>
            <TextInput
              style={styles.titleInput}
              placeholder="What needs to be done?"
              placeholderTextColor={COLORS.textMuted}
              value={title}
              onChangeText={setTitle}
              autoFocus={!taskToEdit}
              maxLength={120}
            />
          </View>

          <DottedDivider marginVertical={14} />

          {/* Category Selector */}
          <View style={styles.section}>
            <View style={styles.labelRowBetween}>
              <Text style={styles.sectionTitle}>SELECT CATEGORY</Text>
              <TouchableOpacity
                onPress={() => onOpenAddCategory()}
                style={styles.addInlineBtn}
                activeOpacity={0.7}
              >
                <Feather name="plus" size={12} color={COLORS.accentRedLight} />
                <Text style={styles.addInlineText}>NEW CATEGORY</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRowHorizontal}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedCategoryId(cat.id);
                    setSelectedSubCategoryId(null);
                  }}
                >
                  <NothingBadge
                    label={cat.name}
                    active={selectedCategoryId === cat.id}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Sub-Category Selector */}
          {selectedCategoryId ? (
            <View style={[styles.section, { marginTop: 12 }]}>
              <View style={styles.labelRowBetween}>
                <Text style={styles.sectionTitle}>SUB-CATEGORY (OPTIONAL)</Text>
                <TouchableOpacity
                  onPress={() => onOpenAddCategory(selectedCategoryId)}
                  style={styles.addInlineBtn}
                  activeOpacity={0.7}
                >
                  <Feather name="plus" size={12} color={COLORS.accentRedLight} />
                  <Text style={styles.addInlineText}>NEW SUB</Text>
                </TouchableOpacity>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRowHorizontal}>
                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedSubCategoryId(null);
                  }}
                >
                  <NothingBadge
                    label="NONE"
                    size="sm"
                    variant="subtle"
                    active={selectedSubCategoryId === null}
                  />
                </TouchableOpacity>

                {filteredSubCategories.map((sub) => (
                  <TouchableOpacity
                    key={sub.id}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSelectedSubCategoryId(sub.id);
                    }}
                  >
                    <NothingBadge
                      label={sub.name}
                      size="sm"
                      variant="subtle"
                      active={selectedSubCategoryId === sub.id}
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          ) : null}

          <DottedDivider marginVertical={14} />

          {/* Due Date & Reminder Section */}
          <View style={styles.section}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>SET DUE DATE & REMINDER</Text>
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setHasDueDate(!hasDueDate);
                }}
                style={[styles.toggleBadge, hasDueDate && styles.toggleBadgeActive]}
              >
                <Text style={[styles.toggleBadgeText, hasDueDate && styles.toggleBadgeTextActive]}>
                  {hasDueDate ? 'DUE DATE: ON' : 'DUE DATE: OFF'}
                </Text>
              </TouchableOpacity>
            </View>

            {hasDueDate && (
              <View style={styles.dueBox}>
                <Text style={styles.subLabel}>DUE TIMEFRAME (HORIZONTAL SELECTOR)</Text>
                
                {/* Horizontal Due Date Chips */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRowHorizontal}>
                  {[
                    { label: 'TODAY', days: 0 },
                    { label: 'TOMORROW', days: 1 },
                    { label: 'IN 3 DAYS', days: 3 },
                    { label: 'NEXT WEEK', days: 7 },
                  ].map((preset) => (
                    <TouchableOpacity
                      key={preset.label}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setDueDateDays(preset.days);
                        setCustomDate(null);
                      }}
                    >
                      <NothingBadge
                        label={preset.label}
                        size="sm"
                        active={dueDateDays === preset.days && customDate === null}
                      />
                    </TouchableOpacity>
                  ))}

                  {/* Calendar Date Picker Chip */}
                  <TouchableOpacity
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setShowDatePicker(true);
                    }}
                  >
                    <NothingBadge
                      label={
                        customDate
                          ? `📅 ${customDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
                          : '📅 PICK FROM CALENDAR'
                      }
                      size="sm"
                      active={customDate !== null}
                    />
                  </TouchableOpacity>
                </ScrollView>

                <Text style={[styles.subLabel, { marginTop: 14 }]}>LOCAL NOTIFICATION REMINDER (HORIZONTAL SELECTOR)</Text>
                
                {/* Horizontal Notification Reminder Chips */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRowHorizontal}>
                  {[
                    { label: 'AT DUE TIME', val: 'exact' },
                    { label: '15M BEFORE', val: '15min' },
                    { label: '1H BEFORE', val: '1hour' },
                    { label: '1D BEFORE', val: '1day' },
                    { label: 'NONE', val: null },
                  ].map((rem) => (
                    <TouchableOpacity
                      key={rem.label}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setReminderTiming(rem.val as NotificationTiming | null);
                      }}
                    >
                      <NothingBadge
                        label={rem.label}
                        size="sm"
                        variant="subtle"
                        active={reminderTiming === rem.val}
                      />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>

          {/* Delete Task Button if Editing */}
          {taskToEdit && onDelete && (
            <View style={{ marginTop: 20 }}>
              <NothingButton
                title="DELETE TASK"
                onPress={() => {
                  onDelete(taskToEdit.id);
                  onClose();
                }}
                variant="danger"
                icon={<Feather name="trash-2" size={16} color={COLORS.textPrimary} />}
              />
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>

        {/* Nothing OS Calendar Date Picker Modal */}
        <NothingDatePickerModal
          visible={showDatePicker}
          initialDate={customDate || new Date()}
          onSelectDate={(date) => {
            setCustomDate(date);
            setDueDateDays(null);
          }}
          onClose={() => setShowDatePicker(false)}
        />
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    height: 54,
  },
  closeBtn: {
    padding: 6,
  },
  headerTitle: {
    fontFamily: FONTS.mono,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.textPrimary,
  },
  saveHeaderBtn: {
    backgroundColor: COLORS.accentRed,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.sm,
  },
  saveHeaderText: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.textPrimary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  section: {
    marginVertical: 4,
  },
  sectionTitle: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    letterSpacing: 1.5,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  subLabel: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.textMuted,
    marginBottom: 6,
  },
  titleInput: {
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorderLight,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    height: 52,
    paddingHorizontal: 16,
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 14,
    fontWeight: '700',
  },
  labelRowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  addInlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  addInlineText: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.accentRedLight,
    marginLeft: 4,
  },
  chipRowHorizontal: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    paddingVertical: 4,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleBadge: {
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorderLight,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  toggleBadgeActive: {
    backgroundColor: COLORS.accentRed,
    borderColor: COLORS.accentRed,
  },
  toggleBadgeText: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.textMuted,
  },
  toggleBadgeTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  dueBox: {
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: 12,
    marginTop: 10,
  },
});

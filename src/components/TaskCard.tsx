import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Task, Category, SubCategory, ViewMode } from '../types';
import { COLORS, FONTS, BORDER_RADIUS } from '../theme/theme';
import { NothingBadge } from './common/NothingBadge';

interface TaskCardProps {
  task: Task;
  category?: Category;
  subCategory?: SubCategory;
  viewMode: ViewMode;
  onToggleComplete: (taskId: string) => void;
  onTogglePin: (taskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  category,
  subCategory,
  viewMode,
  onToggleComplete,
  onTogglePin,
  onEdit,
  onDelete,
}) => {
  const isOverdue = task.dueDate && !task.completed && new Date(task.dueDate).getTime() < Date.now();

  const handleToggle = () => {
    Haptics.impactAsync(
      task.completed ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium
    );
    onToggleComplete(task.id);
  };

  const handlePin = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onTogglePin(task.id);
  };

  const categoryTag = subCategory
    ? `${category?.name || 'CAT'} / ${subCategory.name}`
    : category?.name || 'GENERAL';

  return (
    <TouchableOpacity
      style={[
        styles.cardContainer,
        viewMode === 'grid' && styles.gridCard,
        task.completed && styles.cardCompleted,
        task.pinned && styles.cardPinned,
      ]}
      onPress={() => onEdit(task)}
      activeOpacity={0.8}
    >
      {/* Top Header: Category Tag & Action Buttons (Delete to the left of Star/Bookmark) */}
      <View style={styles.topHeader}>
        <View style={styles.badgeWrap}>
          <NothingBadge
            label={categoryTag}
            size="sm"
            variant="subtle"
          />
        </View>

        <View style={styles.topActionsGroup}>
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              onDelete(task);
            }}
            style={styles.iconBtn}
            activeOpacity={0.7}
          >
            <Feather name="trash-2" size={13} color={COLORS.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              handlePin();
            }}
            style={[styles.iconBtn, { marginLeft: 4 }]}
            activeOpacity={0.7}
          >
            <Feather
              name="bookmark"
              size={13}
              color={task.pinned ? COLORS.accentRedLight : COLORS.textMuted}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content Area: Checkbox + Title */}
      <View style={styles.mainRow}>
        <TouchableOpacity
          onPress={handleToggle}
          style={[styles.checkbox, task.completed && styles.checkboxChecked]}
          activeOpacity={0.7}
        >
          {task.completed && <Feather name="check" size={14} color={COLORS.textPrimary} />}
        </TouchableOpacity>

        <Text
          style={[
            styles.titleText,
            task.completed && styles.titleCompleted,
          ]}
          numberOfLines={viewMode === 'grid' ? 3 : 2}
        >
          {task.title}
        </Text>
      </View>

      {/* Bottom Footer: Due Date if present */}
      {task.dueDate ? (
        <View style={styles.bottomFooter}>
          <View style={[styles.dueBadge, isOverdue && styles.dueOverdue]}>
            <Feather
              name="clock"
              size={10}
              color={isOverdue ? COLORS.accentRedLight : COLORS.textSecondary}
            />
            <Text style={[styles.dueText, isOverdue && styles.dueTextOverdue]}>
              {new Date(task.dueDate).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </Text>
          </View>
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: 14,
    marginBottom: 10,
    position: 'relative',
  },
  gridCard: {
    width: '48.5%',
    marginBottom: 10,
  },
  cardCompleted: {
    opacity: 0.6,
    backgroundColor: '#0A0A0A',
    borderColor: COLORS.surfaceBorderLight,
  },
  cardPinned: {
    borderColor: COLORS.accentRed,
    borderWidth: 1,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  badgeWrap: {
    flex: 1,
    marginRight: 6,
  },
  topActionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    padding: 4,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: COLORS.surfaceBorderLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginTop: 2,
    backgroundColor: COLORS.surfaceElevated,
  },
  checkboxChecked: {
    backgroundColor: COLORS.accentRed,
    borderColor: COLORS.accentRed,
  },
  titleText: {
    flex: 1,
    fontFamily: FONTS.mono,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  bottomFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: 10,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceBorder,
  },
  dueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.badgeBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  dueOverdue: {
    backgroundColor: COLORS.accentRedGlow,
    borderColor: COLORS.accentRed,
    borderWidth: 0.5,
  },
  dueText: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 0.8,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  dueTextOverdue: {
    color: COLORS.accentRedLight,
    fontWeight: '700',
  },
});

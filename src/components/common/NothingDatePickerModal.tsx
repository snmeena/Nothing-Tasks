import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, BORDER_RADIUS } from '../../theme/theme';
import { DottedDivider } from './DottedDivider';

interface NothingDatePickerModalProps {
  visible: boolean;
  initialDate?: Date;
  onSelectDate: (date: Date) => void;
  onClose: () => void;
}

const MONTH_NAMES = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
];
const DAYS_OF_WEEK = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const NothingDatePickerModal: React.FC<NothingDatePickerModalProps> = ({
  visible,
  initialDate,
  onSelectDate,
  onClose,
}) => {
  const [currentMonth, setCurrentMonth] = useState<Date>(initialDate || new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate || new Date());

  if (!visible) return null;

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  // Calculate days in current month & start day offset
  const firstDayOfMonth = new Date(year, month, 1);
  let startingDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sun, 1 = Mon
  startingDayOfWeek = startingDayOfWeek === 0 ? 6 : startingDayOfWeek - 1; // Convert to Mon=0

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const handleDayPress = (day: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const chosen = new Date(year, month, day, 18, 0, 0, 0); // Default to 6:00 PM
    setSelectedDate(chosen);
  };

  const handleConfirm = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSelectDate(selectedDate);
    onClose();
  };

  // Build grid cells
  const gridCells = [];
  for (let i = 0; i < startingDayOfWeek; i++) {
    gridCells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    gridCells.push(d);
  }

  const isToday = (day: number) => {
    const today = new Date();
    return (
      today.getDate() === day &&
      today.getMonth() === month &&
      today.getFullYear() === year
    );
  };

  const isSelected = (day: number) => {
    return (
      selectedDate.getDate() === day &&
      selectedDate.getMonth() === month &&
      selectedDate.getFullYear() === year
    );
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        <View style={styles.pickerBox}>
          {/* Header */}
          <View style={styles.topRow}>
            <Text style={styles.title}>SELECT DUE DATE</Text>
            <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
              <Feather name="x" size={18} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          <DottedDivider marginVertical={10} />

          {/* Month / Year Navigator */}
          <View style={styles.navRow}>
            <TouchableOpacity onPress={handlePrevMonth} style={styles.navBtn}>
              <Feather name="chevron-left" size={18} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.monthTitle}>
              {MONTH_NAMES[month]} {year}
            </Text>
            <TouchableOpacity onPress={handleNextMonth} style={styles.navBtn}>
              <Feather name="chevron-right" size={18} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Days Header */}
          <View style={styles.weekRow}>
            {DAYS_OF_WEEK.map((dw, idx) => (
              <Text key={idx} style={styles.weekDayText}>
                {dw}
              </Text>
            ))}
          </View>

          {/* Calendar Day Grid */}
          <View style={styles.grid}>
            {gridCells.map((day, idx) => {
              if (day === null) {
                return <View key={idx} style={styles.dayCellEmpty} />;
              }

              const selected = isSelected(day);
              const today = isToday(day);

              return (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.dayCell,
                    today && styles.dayToday,
                    selected && styles.daySelected,
                  ]}
                  onPress={() => handleDayPress(day)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.dayText,
                      today && styles.dayTextToday,
                      selected && styles.dayTextSelected,
                    ]}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <DottedDivider marginVertical={12} />

          {/* Footer Action */}
          <View style={styles.footerRow}>
            <Text style={styles.selectedDisplay}>
              SELECTED: {selectedDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </Text>
            <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
              <Text style={styles.confirmText}>CONFIRM DATE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  pickerBox: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorderLight,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.textPrimary,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  navBtn: {
    padding: 6,
  },
  monthTitle: {
    fontFamily: FONTS.mono,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: COLORS.textPrimary,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  weekDayText: {
    width: 38,
    textAlign: 'center',
    fontFamily: FONTS.mono,
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  dayCellEmpty: {
    width: 38,
    height: 36,
  },
  dayCell: {
    width: 38,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    marginVertical: 2,
  },
  dayToday: {
    borderWidth: 1,
    borderColor: COLORS.accentRed,
  },
  daySelected: {
    backgroundColor: COLORS.accentRed,
  },
  dayText: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  dayTextToday: {
    color: COLORS.accentRedLight,
    fontWeight: '700',
  },
  dayTextSelected: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedDisplay: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 0.8,
    color: COLORS.textSecondary,
  },
  confirmBtn: {
    backgroundColor: COLORS.accentRed,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.sm,
  },
  confirmText: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: 1,
  },
});

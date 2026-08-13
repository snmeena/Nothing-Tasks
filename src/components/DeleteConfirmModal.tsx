import React from 'react';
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
import { COLORS, FONTS, BORDER_RADIUS } from '../theme/theme';
import { NothingButton } from './common/NothingButton';
import { DottedDivider } from './common/DottedDivider';

interface DeleteConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
}) => {
  if (!visible) return null;

  const handleConfirm = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    onConfirm();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <TouchableWithoutFeedback onPress={onCancel}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        <View style={styles.dialogBox}>
          {/* Header */}
          <View style={styles.topRow}>
            <View style={styles.redDot} />
            <Text style={styles.dialogTitle}>{title.toUpperCase()}</Text>
          </View>

          <DottedDivider marginVertical={10} color={COLORS.surfaceBorderLight} />

          {/* Message */}
          <Text style={styles.messageText}>{message}</Text>

          {/* Action Buttons */}
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel} activeOpacity={0.7}>
              <Text style={styles.cancelText}>CANCEL</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.deleteBtn} onPress={handleConfirm} activeOpacity={0.7}>
              <Feather name="trash-2" size={14} color={COLORS.textPrimary} style={{ marginRight: 6 }} />
              <Text style={styles.deleteText}>DELETE</Text>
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
  dialogBox: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.accentRed,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  redDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accentRed,
    marginRight: 10,
  },
  dialogTitle: {
    fontFamily: FONTS.mono,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.textPrimary,
    flex: 1,
  },
  messageText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginVertical: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 14,
    gap: 10,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.background,
    borderColor: COLORS.surfaceBorderLight,
    borderWidth: 1,
  },
  cancelText: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.textSecondary,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.accentRed,
  },
  deleteText: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.textPrimary,
  },
});

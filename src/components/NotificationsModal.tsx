import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { UserProfile, NotificationPreference, NotificationTiming } from '../types';
import { COLORS, FONTS, BORDER_RADIUS } from '../theme/theme';
import { NothingButton } from './common/NothingButton';
import { DottedDivider } from './common/DottedDivider';
import { NothingBadge } from './common/NothingBadge';
import { NotificationService } from '../services/notifications';

interface NotificationsModalProps {
  visible: boolean;
  userProfile: UserProfile;
  onClose: () => void;
  onSavePreference: (updatedPref: NotificationPreference) => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  visible,
  userProfile,
  onClose,
  onSavePreference,
}) => {
  const [pref, setPref] = useState<NotificationPreference>(
    userProfile.notificationPreference || {
      enabled: true,
      timing: 'exact',
      taskDueReminders: true,
      dailyCheckout: { enabled: true, time: '21:00' },
      eveningReview: { enabled: false, time: '20:00' },
      morningPlan: { enabled: true, time: '08:00' },
      sound: true,
      vibrate: true,
    }
  );

  useEffect(() => {
    if (userProfile.notificationPreference) {
      setPref(userProfile.notificationPreference);
    }
  }, [userProfile, visible]);

  if (!visible) return null;

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSavePreference(pref);
    onClose();
  };

  const handleTestNotif = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const success = await NotificationService.sendTestNotification();
    if (success) {
      Alert.alert('Test Trigger Sent', 'Local notification scheduled successfully!');
    } else {
      Alert.alert('Permission Info', 'System notification permissions are managed in device settings.');
    }
  };

  const formatTime12h = (time24: string) => {
    if (!time24) return '9:00 PM';
    const [h, m] = time24.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${m.toString().padStart(2, '0')} ${period}`;
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
            <Feather name="x" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>NOTIFICATION CENTER</Text>
          <TouchableOpacity onPress={handleSave} style={styles.saveBtn} activeOpacity={0.7}>
            <Text style={styles.saveBtnText}>SAVE</Text>
          </TouchableOpacity>
        </View>

        <DottedDivider marginVertical={0} />

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          {/* Master Switch */}
          <View style={styles.cardMaster}>
            <View style={styles.rowBetween}>
              <View style={styles.masterLeft}>
                <Feather name="bell" size={20} color={COLORS.accentRedLight} style={{ marginRight: 10 }} />
                <View>
                  <Text style={styles.masterTitle}>ALLOW NOTIFICATIONS</Text>
                  <Text style={styles.masterSub}>Master toggle for all local app alerts</Text>
                </View>
              </View>
              <Switch
                value={pref.enabled}
                onValueChange={(val) => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setPref({ ...pref, enabled: val });
                }}
                trackColor={{ false: COLORS.surfaceBorder, true: COLORS.accentRed }}
                thumbColor={COLORS.textPrimary}
              />
            </View>

            {NotificationService.isExpoGoMode() && (
              <View style={{ marginTop: 12 }}>
                <NothingBadge
                  label="EXPO GO MODE: IN-APP ALERTS ACTIVE (BUILD APK FOR FULL NATIVE OS PUSH)"
                  variant="subtle"
                  size="sm"
                />
              </View>
            )}
          </View>

          {pref.enabled && (
            <>
              <DottedDivider marginVertical={16} />

              {/* 1. Task Due Reminders */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>1. TASK DUE ALERTS</Text>
                <View style={styles.cardRow}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.rowLabel}>TASK DUE NOTIFICATIONS</Text>
                    <Switch
                      value={pref.taskDueReminders}
                      onValueChange={(val) => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setPref({ ...pref, taskDueReminders: val });
                      }}
                      trackColor={{ false: COLORS.surfaceBorder, true: COLORS.accentRed }}
                      thumbColor={COLORS.textPrimary}
                    />
                  </View>

                  {pref.taskDueReminders && (
                    <View style={{ marginTop: 12 }}>
                      <Text style={styles.subLabel}>DEFAULT REMINDER LEAD TIME</Text>
                      <View style={styles.chipRow}>
                        {[
                          { label: 'AT DUE TIME', val: 'exact' },
                          { label: '15M BEFORE', val: '15min' },
                          { label: '1H BEFORE', val: '1hour' },
                          { label: '1D BEFORE', val: '1day' },
                        ].map((t) => (
                          <TouchableOpacity
                            key={t.val}
                            onPress={() => {
                              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                              setPref({ ...pref, timing: t.val as NotificationTiming });
                            }}
                          >
                            <NothingBadge
                              label={t.label}
                              size="sm"
                              active={pref.timing === t.val}
                            />
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              </View>

              <DottedDivider marginVertical={16} />

              {/* 2. Daily Checkout Notification */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>2. DAILY CHECKOUT REMINDER</Text>
                <View style={styles.cardRow}>
                  <View style={styles.rowBetween}>
                    <View>
                      <Text style={styles.rowLabel}>NIGHTLY TASK CHECKOUT</Text>
                      <Text style={styles.rowSub}>Daily reminder to complete open items & wrap up</Text>
                    </View>
                    <Switch
                      value={pref.dailyCheckout?.enabled ?? true}
                      onValueChange={(val) => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setPref({
                          ...pref,
                          dailyCheckout: { ...(pref.dailyCheckout || { time: '21:00' }), enabled: val },
                        });
                      }}
                      trackColor={{ false: COLORS.surfaceBorder, true: COLORS.accentRed }}
                      thumbColor={COLORS.textPrimary}
                    />
                  </View>

                  {pref.dailyCheckout?.enabled && (
                    <View style={{ marginTop: 14 }}>
                      <Text style={styles.subLabel}>
                        SELECT CHECKOUT TIME ({formatTime12h(pref.dailyCheckout?.time || '21:00')})
                      </Text>
                      <View style={styles.chipRow}>
                        {[
                          { label: '8:00 PM', val: '20:00' },
                          { label: '9:00 PM', val: '21:00' },
                          { label: '10:00 PM', val: '22:00' },
                          { label: '11:00 PM', val: '23:00' },
                        ].map((preset) => (
                          <TouchableOpacity
                            key={preset.val}
                            onPress={() => {
                              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                              setPref({
                                ...pref,
                                dailyCheckout: { enabled: true, time: preset.val },
                              });
                            }}
                          >
                            <NothingBadge
                              label={preset.label}
                              size="sm"
                              active={pref.dailyCheckout?.time === preset.val}
                            />
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              </View>

              <DottedDivider marginVertical={16} />

              {/* 3. Morning Planning Notification */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>3. MORNING PLANNING REMINDER</Text>
                <View style={styles.cardRow}>
                  <View style={styles.rowBetween}>
                    <View>
                      <Text style={styles.rowLabel}>MORNING DAY PLANNER</Text>
                      <Text style={styles.rowSub}>Start your day with top priority task overview</Text>
                    </View>
                    <Switch
                      value={pref.morningPlan?.enabled ?? true}
                      onValueChange={(val) => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setPref({
                          ...pref,
                          morningPlan: { ...(pref.morningPlan || { time: '08:00' }), enabled: val },
                        });
                      }}
                      trackColor={{ false: COLORS.surfaceBorder, true: COLORS.accentRed }}
                      thumbColor={COLORS.textPrimary}
                    />
                  </View>

                  {pref.morningPlan?.enabled && (
                    <View style={{ marginTop: 14 }}>
                      <Text style={styles.subLabel}>
                        SELECT MORNING TIME ({formatTime12h(pref.morningPlan?.time || '08:00')})
                      </Text>
                      <View style={styles.chipRow}>
                        {[
                          { label: '7:00 AM', val: '07:00' },
                          { label: '8:00 AM', val: '08:00' },
                          { label: '9:00 AM', val: '09:00' },
                          { label: '10:00 AM', val: '10:00' },
                        ].map((preset) => (
                          <TouchableOpacity
                            key={preset.val}
                            onPress={() => {
                              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                              setPref({
                                ...pref,
                                morningPlan: { enabled: true, time: preset.val },
                              });
                            }}
                          >
                            <NothingBadge
                              label={preset.label}
                              size="sm"
                              active={pref.morningPlan?.time === preset.val}
                            />
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              </View>

              <DottedDivider marginVertical={16} />

              {/* 4. Sound & Haptics */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>4. AUDIO & VIBRATION</Text>
                <View style={styles.cardRow}>
                  <View style={[styles.rowBetween, { marginBottom: 12 }]}>
                    <Text style={styles.rowLabel}>PLAY ALERT SOUND</Text>
                    <Switch
                      value={pref.sound}
                      onValueChange={(val) => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setPref({ ...pref, sound: val });
                      }}
                      trackColor={{ false: COLORS.surfaceBorder, true: COLORS.accentRed }}
                      thumbColor={COLORS.textPrimary}
                    />
                  </View>

                  <View style={styles.rowBetween}>
                    <Text style={styles.rowLabel}>HAPTIC VIBRATION</Text>
                    <Switch
                      value={pref.vibrate}
                      onValueChange={(val) => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        setPref({ ...pref, vibrate: val });
                      }}
                      trackColor={{ false: COLORS.surfaceBorder, true: COLORS.accentRed }}
                      thumbColor={COLORS.textPrimary}
                    />
                  </View>
                </View>
              </View>

              {/* Test Button */}
              <View style={{ marginTop: 20 }}>
                <NothingButton
                  title="TEST LOCAL NOTIFICATION"
                  onPress={handleTestNotif}
                  variant="secondary"
                  icon={<Feather name="bell" size={16} color={COLORS.textPrimary} />}
                />
              </View>
            </>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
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
  saveBtn: {
    backgroundColor: COLORS.accentRed,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.sm,
  },
  saveBtnText: {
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
  cardMaster: {
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.accentRed,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: 16,
  },
  masterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  masterTitle: {
    fontFamily: FONTS.mono,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.textPrimary,
  },
  masterSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  section: {
    marginVertical: 2,
  },
  sectionTitle: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    letterSpacing: 1.5,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  cardRow: {
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.textPrimary,
  },
  rowSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  subLabel: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    letterSpacing: 1,
    color: COLORS.textMuted,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});

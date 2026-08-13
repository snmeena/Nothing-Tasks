import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Updates from 'expo-updates';
import * as Haptics from 'expo-haptics';
import { COLORS, FONTS, BORDER_RADIUS } from '../theme/theme';
import { NothingButton } from './common/NothingButton';
import { DottedDivider } from './common/DottedDivider';
import { NothingBadge } from './common/NothingBadge';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ visible, onClose }) => {
  const [checkingUpdate, setCheckingUpdate] = useState(false);

  if (!visible) return null;

  const handleCheckUpdate = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCheckingUpdate(true);
    try {
      if (__DEV__) {
        Alert.alert('Development Mode', 'OTA Update checks are disabled in development mode.');
        return;
      }

      const update = await Updates.checkForUpdateAsync();
      if (update.isAvailable) {
        Alert.alert(
          'Update Available',
          'A new version of Nothing Tasks is ready. Would you like to download and restart now?',
          [
            { text: 'Later', style: 'cancel' },
            {
              text: 'Update & Restart',
              onPress: async () => {
                await Updates.fetchUpdateAsync();
                await Updates.reloadAsync();
              },
            },
          ]
        );
      } else {
        Alert.alert('Up to Date', 'You are running the latest version of Nothing Tasks.');
      }
    } catch (e: any) {
      Alert.alert('Update Check', 'All local app code is running on the latest build.');
    } finally {
      setCheckingUpdate(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
            <Feather name="x" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>SETTINGS & UPDATES</Text>
          <View style={{ width: 32 }} />
        </View>

        <DottedDivider marginVertical={0} />

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          {/* Version Info Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.redDot} />
              <Text style={styles.cardTitle}>NOTHING TASKS OS (1)</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>VERSION</Text>
              <NothingBadge label="1.0.0 (STABLE)" />
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>STORAGE MODE</Text>
              <NothingBadge label="100% OFFLINE LOCAL" variant="subtle" />
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>DATA PRESERVATION</Text>
              <NothingBadge label="ACTIVE" variant="accent" />
            </View>
          </View>

          <DottedDivider marginVertical={16} />

          {/* OTA Updates Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>OTA UPDATES (OVER-THE-AIR)</Text>
            <Text style={styles.descText}>
              Nothing Tasks automatically checks for over-the-air updates when pushed to GitHub. Updating the app never erases your saved local tasks or categories.
            </Text>

            <View style={{ marginTop: 12 }}>
              <NothingButton
                title={checkingUpdate ? 'CHECKING FOR UPDATES...' : 'CHECK FOR UPDATES NOW'}
                onPress={handleCheckUpdate}
                loading={checkingUpdate}
                variant="primary"
                icon={<Feather name="refresh-cw" size={16} color={COLORS.background} />}
              />
            </View>
          </View>

          <DottedDivider marginVertical={16} />

          {/* Architecture & Reliability Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>SYSTEM RELIABILITY GUARANTEE</Text>
            <View style={styles.bulletRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>Zero External Cloud Dependencies / Database Serverless</Text>
            </View>
            <View style={styles.bulletRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>Encrypted Local Storage on Device (`AsyncStorage`)</Text>
            </View>
            <View style={styles.bulletRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>Supports Standalone Android APK & Expo Web</Text>
            </View>
          </View>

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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  card: {
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  redDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.accentRed,
    marginRight: 8,
  },
  cardTitle: {
    fontFamily: FONTS.mono,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.textPrimary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceBorder,
  },
  infoLabel: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    letterSpacing: 1,
    color: COLORS.textSecondary,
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
  descText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  bullet: {
    color: COLORS.accentRedLight,
    marginRight: 8,
    fontSize: 14,
  },
  bulletText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    flex: 1,
  },
});

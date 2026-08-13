import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../types';
import { COLORS, FONTS, BORDER_RADIUS } from '../theme/theme';
import { NothingButton } from './common/NothingButton';
import { DottedDivider } from './common/DottedDivider';
import { StorageService } from '../services/storage';
import { DeleteConfirmModal } from './DeleteConfirmModal';

interface ProfileModalProps {
  visible: boolean;
  userProfile: UserProfile;
  stats: { total: number; completed: number; categoriesCount: number };
  onClose: () => void;
  onUpdateProfile: (updated: UserProfile) => void;
  onRefreshData: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  visible,
  userProfile,
  stats,
  onClose,
  onUpdateProfile,
  onRefreshData,
}) => {
  const [name, setName] = useState(userProfile.name);
  const [imageUri, setImageUri] = useState<string | null>(userProfile.imageUri);
  const [showRemovePhotoConfirm, setShowRemovePhotoConfirm] = useState(false);
  const [showResetDataConfirm, setShowResetDataConfirm] = useState(false);

  useEffect(() => {
    setName(userProfile.name);
    setImageUri(userProfile.imageUri);
  }, [userProfile, visible]);

  const handlePickImage = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
      }
    } catch (e) {
      console.error('Error picking image:', e);
    }
  };

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const updated: UserProfile = {
      ...userProfile,
      name: name.trim() || 'User',
      imageUri,
    };
    onUpdateProfile(updated);
    onClose();
  };

  const handleExportData = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const jsonString = await StorageService.exportData();
    try {
      await Share.share({
        message: jsonString,
        title: 'Nothing Tasks Local Backup',
      });
    } catch (e) {
      console.error('Error sharing backup:', e);
    }
  };

  const handleConfirmResetData = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    await StorageService.clearAllData();
    setShowResetDataConfirm(false);
    onRefreshData();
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
          <Text style={styles.headerTitle}>USER PROFILE & SETTINGS</Text>
          <TouchableOpacity onPress={handleSave} style={styles.saveHeaderBtn} activeOpacity={0.7}>
            <Text style={styles.saveHeaderText}>SAVE</Text>
          </TouchableOpacity>
        </View>

        <DottedDivider marginVertical={0} />

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          {/* Avatar Section */}
          <View style={styles.avatarRow}>
            <TouchableOpacity onPress={handlePickImage} activeOpacity={0.8} style={styles.avatarBorder}>
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarInitials}>
                    {(name || 'U').slice(0, 2).toUpperCase()}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
            <View style={styles.avatarInfo}>
              <Text style={styles.avatarTitle}>{name.toUpperCase() || 'USER'}</Text>
              <TouchableOpacity onPress={handlePickImage} activeOpacity={0.7}>
                <Text style={styles.changePhotoText}>[ CHANGE PROFILE PHOTO ]</Text>
              </TouchableOpacity>
              {imageUri && (
                <TouchableOpacity
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setShowRemovePhotoConfirm(true);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.removePhotoText}>[ REMOVE PHOTO ]</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Name Field */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>PROFILE NAME</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Enter your name"
              placeholderTextColor={COLORS.textMuted}
              maxLength={30}
            />
          </View>

          <DottedDivider marginVertical={16} />

          {/* Workspace Stats Widget */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>LOCAL WORKSPACE METRICS</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.total}</Text>
                <Text style={styles.statLabel}>TOTAL TASKS</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.completed}</Text>
                <Text style={styles.statLabel}>COMPLETED</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{stats.categoriesCount}</Text>
                <Text style={styles.statLabel}>CATEGORIES</Text>
              </View>
            </View>
          </View>

          <DottedDivider marginVertical={16} />

          {/* Data Management */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>DATA & OTA UPDATES</Text>
            <Text style={styles.dataNotice}>
              All data is stored offline on device local storage. Updating or installing APK OTA will preserve all your tasks and profile.
            </Text>

            <View style={styles.actionColumn}>
              <NothingButton
                title="EXPORT BACKUP (JSON)"
                onPress={handleExportData}
                variant="secondary"
                icon={<Feather name="download" size={16} color={COLORS.textPrimary} />}
                style={{ marginBottom: 10 }}
              />

              <NothingButton
                title="RESET ALL LOCAL DATA"
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setShowResetDataConfirm(true);
                }}
                variant="danger"
                icon={<Feather name="trash-2" size={16} color={COLORS.textPrimary} />}
              />
            </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>

        {/* Custom Nothing OS Remove Photo Confirmation Modal */}
        <DeleteConfirmModal
          visible={showRemovePhotoConfirm}
          title="REMOVE PROFILE PHOTO"
          message="Are you sure you want to remove your profile picture? You can upload a new one anytime."
          onConfirm={() => {
            setImageUri(null);
            setShowRemovePhotoConfirm(false);
          }}
          onCancel={() => setShowRemovePhotoConfirm(false)}
        />

        {/* Custom Nothing OS Reset Data Confirmation Modal */}
        <DeleteConfirmModal
          visible={showResetDataConfirm}
          title="RESET ALL LOCAL DATA"
          message="Are you sure you want to erase all tasks, categories, and settings? This action cannot be undone."
          onConfirm={handleConfirmResetData}
          onCancel={() => setShowResetDataConfirm(false)}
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
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarBorder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: COLORS.accentRed,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    fontFamily: FONTS.mono,
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  avatarInfo: {
    marginLeft: 16,
    flex: 1,
  },
  avatarTitle: {
    fontFamily: FONTS.mono,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  changePhotoText: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    letterSpacing: 1,
    color: COLORS.accentRedLight,
    marginTop: 2,
  },
  removePhotoText: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    letterSpacing: 1,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  section: {
    marginVertical: 4,
  },
  sectionTitle: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    letterSpacing: 1.5,
    color: COLORS.textSecondary,
    marginBottom: 10,
  },
  input: {
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorderLight,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    height: 48,
    paddingHorizontal: 16,
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 14,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: 12,
    marginHorizontal: 3,
    alignItems: 'center',
  },
  statNumber: {
    fontFamily: FONTS.mono,
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontFamily: FONTS.mono,
    fontSize: 8,
    letterSpacing: 0.8,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  dataNotice: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 12,
  },
  actionColumn: {
    marginTop: 6,
  },
});

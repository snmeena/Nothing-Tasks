import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Image,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { UserProfile } from '../types';
import { COLORS, FONTS, BORDER_RADIUS } from '../theme/theme';
import { DottedDivider } from './common/DottedDivider';

interface SideDrawerProps {
  visible: boolean;
  userProfile: UserProfile;
  onClose: () => void;
  onSelectOption: (option: 'profile' | 'notifications' | 'categories' | 'settings') => void;
}

export const SideDrawer: React.FC<SideDrawerProps> = ({
  visible,
  userProfile,
  onClose,
  onSelectOption,
}) => {
  if (!visible) return null;

  const handlePressOption = (option: 'profile' | 'notifications' | 'categories' | 'settings') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
    onSelectOption(option);
  };

  const getInitials = (name: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        <SafeAreaView style={styles.drawerContainer} edges={['top', 'left', 'bottom']}>
          {/* Drawer Header with Profile summary */}
          <View style={styles.drawerHeader}>
            <View style={styles.avatarBorder}>
              {userProfile.imageUri ? (
                <Image source={{ uri: userProfile.imageUri }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarInitials}>
                    {getInitials(userProfile.name || 'User')}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.profileTextGroup}>
              <Text style={styles.profileName} numberOfLines={1}>
                {userProfile.name.toUpperCase() || 'USER'}
              </Text>
              <Text style={styles.profileTag}>NOTHING WORKSPACE • OS (1)</Text>
            </View>

            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <DottedDivider marginVertical={12} />

          {/* Drawer Menu Items */}
          <View style={styles.menuItemsGroup}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => handlePressOption('profile')}
              activeOpacity={0.7}
            >
              <View style={styles.menuIconBox}>
                <Feather name="user" size={18} color={COLORS.textPrimary} />
              </View>
              <Text style={styles.menuItemText}>PROFILE</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => handlePressOption('notifications')}
              activeOpacity={0.7}
            >
              <View style={styles.menuIconBox}>
                <Feather name="bell" size={18} color={COLORS.textPrimary} />
              </View>
              <Text style={styles.menuItemText}>NOTIFICATIONS</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => handlePressOption('categories')}
              activeOpacity={0.7}
            >
              <View style={styles.menuIconBox}>
                <Feather name="folder" size={18} color={COLORS.textPrimary} />
              </View>
              <Text style={styles.menuItemText}>MANAGE CATEGORIES</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => handlePressOption('settings')}
              activeOpacity={0.7}
            >
              <View style={styles.menuIconBox}>
                <Feather name="settings" size={18} color={COLORS.textPrimary} />
              </View>
              <Text style={styles.menuItemText}>SETTINGS & UPDATES</Text>
            </TouchableOpacity>
          </View>

          {/* Drawer Footer */}
          <View style={styles.drawerFooter}>
            <DottedDivider marginVertical={12} />
            <Text style={styles.footerBrand}>N-TASKS MOBILE • v1.0.0</Text>
            <Text style={styles.footerSub}>ALL DATA SAVED LOCALLY ON DEVICE</Text>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  drawerContainer: {
    width: '80%',
    maxWidth: 320,
    backgroundColor: COLORS.background,
    borderColor: COLORS.surfaceBorder,
    borderRightWidth: 1,
    paddingTop: 16,
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
  },
  avatarBorder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: COLORS.accentRed,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
  },
  avatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    fontFamily: FONTS.mono,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  profileTextGroup: {
    marginLeft: 12,
    flex: 1,
  },
  profileName: {
    fontFamily: FONTS.mono,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: COLORS.textPrimary,
  },
  profileTag: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 0.8,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
  },
  menuItemsGroup: {
    marginTop: 10,
    flex: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    marginBottom: 10,
  },
  menuIconBox: {
    width: 28,
    alignItems: 'center',
    marginRight: 10,
  },
  menuItemText: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.textPrimary,
  },
  drawerFooter: {
    paddingBottom: 24,
  },
  footerBrand: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  footerSub: {
    fontFamily: FONTS.mono,
    fontSize: 8,
    letterSpacing: 0.8,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
});

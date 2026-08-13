import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserProfile } from '../types';
import { COLORS, FONTS } from '../theme/theme';
import { DottedDivider } from './common/DottedDivider';

interface AppHeaderProps {
  userProfile: UserProfile;
  onOpenDrawer: () => void;
  onOpenProfile: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  userProfile,
  onOpenDrawer,
  onOpenProfile,
}) => {
  const getInitials = (name: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <View style={styles.headerContainer}>
      <View style={styles.topRow}>
        {/* Left Side: Hamburger Menu Icon + App Brand */}
        <View style={styles.leftSection}>
          <TouchableOpacity
            style={styles.hamburgerBtn}
            onPress={onOpenDrawer}
            activeOpacity={0.7}
          >
            <Feather name="menu" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>

          <View style={styles.brandContainer}>
            <View style={styles.redDot} />
            <Text style={styles.appName}>N-TASKS</Text>
            <Text style={styles.appSubTag}>OS (1)</Text>
          </View>
        </View>

        {/* Right Side: Profile Icon / Avatar */}
        <TouchableOpacity
          style={styles.profileButton}
          onPress={onOpenProfile}
          activeOpacity={0.7}
        >
          {userProfile.name ? (
            <Text style={styles.userNameText} numberOfLines={1}>
              {userProfile.name.split(' ')[0].toUpperCase()}
            </Text>
          ) : null}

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
        </TouchableOpacity>
      </View>

      {/* Separating Line Below Header */}
      <DottedDivider marginVertical={10} color={COLORS.surfaceBorderLight} />
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hamburgerBtn: {
    padding: 6,
    marginRight: 10,
    marginLeft: -4,
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  redDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accentRed,
    marginRight: 6,
  },
  appName: {
    fontFamily: FONTS.mono,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 1.8,
    color: COLORS.textPrimary,
  },
  appSubTag: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.textMuted,
    marginLeft: 6,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  profileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    paddingLeft: 10,
    paddingRight: 4,
    paddingVertical: 4,
    borderRadius: 24,
  },
  userNameText: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    letterSpacing: 1,
    color: COLORS.textSecondary,
    marginRight: 8,
    maxWidth: 80,
  },
  avatarBorder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.accentRed,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  avatarImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
});

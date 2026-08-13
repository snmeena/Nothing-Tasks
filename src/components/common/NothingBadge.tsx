import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS } from '../../theme/theme';

interface NothingBadgeProps {
  label: string;
  variant?: 'default' | 'accent' | 'subtle' | 'outline';
  size?: 'sm' | 'md';
  active?: boolean;
}

export const NothingBadge: React.FC<NothingBadgeProps> = ({
  label,
  variant = 'default',
  size = 'md',
  active = false,
}) => {
  const getContainerStyle = () => {
    if (active) {
      return { backgroundColor: COLORS.accentRed, borderColor: COLORS.accentRed };
    }
    switch (variant) {
      case 'accent':
        return { backgroundColor: COLORS.accentRedGlow, borderColor: COLORS.accentRed };
      case 'subtle':
        return { backgroundColor: COLORS.surfaceElevated, borderColor: COLORS.surfaceBorder };
      case 'outline':
        return { backgroundColor: 'transparent', borderColor: COLORS.surfaceBorderLight };
      case 'default':
      default:
        return { backgroundColor: COLORS.badgeBg, borderColor: COLORS.badgeBorder };
    }
  };

  const getTextStyle = () => {
    if (active) {
      return { color: COLORS.textPrimary, fontWeight: '700' as const };
    }
    if (variant === 'accent') {
      return { color: COLORS.accentRedLight };
    }
    return { color: COLORS.textSecondary };
  };

  return (
    <View style={[styles.container, getContainerStyle(), size === 'sm' && styles.containerSm]}>
      <Text style={[styles.text, getTextStyle(), size === 'sm' && styles.textSm]}>
        {label.toUpperCase()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    alignItems: 'center',
  },
  containerSm: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  text: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    letterSpacing: 1.2,
    color: COLORS.textPrimary,
  },
  textSm: {
    fontSize: 9,
    letterSpacing: 0.8,
  },
});

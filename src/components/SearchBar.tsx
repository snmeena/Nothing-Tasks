import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { ViewMode } from '../types';
import { COLORS, FONTS, BORDER_RADIUS } from '../theme/theme';

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  viewMode: ViewMode;
  onToggleViewMode: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  searchQuery,
  onSearchChange,
  viewMode,
  onToggleViewMode,
}) => {
  const handleToggleView = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggleViewMode();
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Feather name="search" size={16} color={COLORS.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={styles.input}
          placeholder="SEARCH NOTES & TASKS..."
          placeholderTextColor={COLORS.textMuted}
          value={searchQuery}
          onChangeText={onSearchChange}
          autoCapitalize="none"
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => onSearchChange('')} style={styles.clearBtn}>
            <Feather name="x" size={14} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ) : null}
      </View>

      <TouchableOpacity style={styles.viewToggleBtn} onPress={handleToggleView} activeOpacity={0.7}>
        <Feather
          name={viewMode === 'grid' ? 'list' : 'grid'}
          size={18}
          color={COLORS.textPrimary}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginVertical: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    height: 42,
    paddingHorizontal: 12,
    marginRight: 10,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  clearBtn: {
    padding: 4,
  },
  viewToggleBtn: {
    width: 42,
    height: 42,
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

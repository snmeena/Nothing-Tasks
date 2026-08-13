import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { Category, SubCategory } from '../types';
import { COLORS, FONTS } from '../theme/theme';
import { NothingBadge } from './common/NothingBadge';

interface CategoryBarProps {
  categories: Category[];
  subCategories: SubCategory[];
  selectedCategoryId: string | null;
  selectedSubCategoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  onSelectSubCategory: (subCategoryId: string | null) => void;
  onOpenAddCategory: (parentCategoryId?: string) => void;
}

export const CategoryBar: React.FC<CategoryBarProps> = ({
  categories,
  subCategories,
  selectedCategoryId,
  selectedSubCategoryId,
  onSelectCategory,
  onSelectSubCategory,
  onOpenAddCategory,
}) => {
  // Filter sub-categories belonging to currently selected category
  const activeSubCategories = selectedCategoryId
    ? subCategories.filter((s) => s.categoryId === selectedCategoryId)
    : [];

  const handleCategoryPress = (id: string | null) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelectCategory(id);
    onSelectSubCategory(null); // Reset subcategory filter when changing category
  };

  const handleSubCategoryPress = (id: string | null) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelectSubCategory(id);
  };

  return (
    <View style={styles.container}>
      {/* Category Chips Scroll */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {categories.length === 0 ? (
          <TouchableOpacity
            style={[styles.addBtn, { borderColor: COLORS.accentRed, borderStyle: 'solid' }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onOpenAddCategory();
            }}
            activeOpacity={0.7}
          >
            <Feather name="plus" size={12} color={COLORS.accentRedLight} />
            <Text style={[styles.addBtnText, { color: COLORS.accentRedLight, fontWeight: '700' }]}>
              CREATE FIRST CATEGORY
            </Text>
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity onPress={() => handleCategoryPress(null)}>
              <NothingBadge label="ALL" active={selectedCategoryId === null} />
            </TouchableOpacity>

            {categories.map((cat) => (
              <TouchableOpacity key={cat.id} onPress={() => handleCategoryPress(cat.id)}>
                <NothingBadge label={cat.name} active={selectedCategoryId === cat.id} />
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onOpenAddCategory();
              }}
              activeOpacity={0.7}
            >
              <Feather name="plus" size={12} color={COLORS.textSecondary} />
              <Text style={styles.addBtnText}>CATEGORY</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      {/* Sub-Category Chips Scroll (Only if a Category is selected) */}
      {selectedCategoryId ? (
        <View style={styles.subCategoryContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.subScrollContent}
          >
            <Text style={styles.subPrefix}>SUB:</Text>

            <TouchableOpacity onPress={() => handleSubCategoryPress(null)}>
              <NothingBadge
                label="ALL"
                size="sm"
                active={selectedSubCategoryId === null}
                variant="subtle"
              />
            </TouchableOpacity>

            {activeSubCategories.map((sub) => (
              <TouchableOpacity key={sub.id} onPress={() => handleSubCategoryPress(sub.id)}>
                <NothingBadge
                  label={sub.name}
                  size="sm"
                  active={selectedSubCategoryId === sub.id}
                  variant="subtle"
                />
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.addSubBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onOpenAddCategory(selectedCategoryId);
              }}
              activeOpacity={0.7}
            >
              <Feather name="plus" size={10} color={COLORS.accentRedLight} />
              <Text style={styles.addSubBtnText}>SUB</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 8,
    alignItems: 'center',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorderLight,
    borderStyle: 'dashed',
  },
  addBtnText: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    letterSpacing: 1,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  subCategoryContainer: {
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceBorder,
  },
  subScrollContent: {
    paddingHorizontal: 20,
    gap: 6,
    alignItems: 'center',
  },
  subPrefix: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.textMuted,
    marginRight: 4,
  },
  addSubBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.accentRed,
    backgroundColor: COLORS.badgeBg,
  },
  addSubBtnText: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 0.8,
    color: COLORS.accentRedLight,
    marginLeft: 2,
  },
});

import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Category } from '../types';
import { COLORS, FONTS, BORDER_RADIUS } from '../theme/theme';
import { NothingButton } from './common/NothingButton';
import { DottedDivider } from './common/DottedDivider';
import { NothingBadge } from './common/NothingBadge';

interface CategoryModalProps {
  visible: boolean;
  categories: Category[];
  parentCategoryId?: string | null;
  onClose: () => void;
  onSaveCategory: (name: string) => void;
  onSaveSubCategory: (name: string, categoryId: string) => void;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({
  visible,
  categories,
  parentCategoryId,
  onClose,
  onSaveCategory,
  onSaveSubCategory,
}) => {
  const [isSubCategory, setIsSubCategory] = useState(false);
  const [name, setName] = useState('');
  const [selectedParentId, setSelectedParentId] = useState<string>('');

  useEffect(() => {
    setName('');
    if (parentCategoryId) {
      setIsSubCategory(true);
      setSelectedParentId(parentCategoryId);
    } else {
      setIsSubCategory(false);
      setSelectedParentId(categories[0]?.id || '');
    }
  }, [parentCategoryId, visible, categories]);

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Required Field', 'Please enter a name.');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (isSubCategory) {
      if (!selectedParentId) {
        Alert.alert('Required', 'Please select a parent category.');
        return;
      }
      onSaveSubCategory(name.trim(), selectedParentId);
    } else {
      onSaveCategory(name.trim());
    }

    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
            <Feather name="x" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isSubCategory ? 'NEW SUB-CATEGORY' : 'NEW CATEGORY'}
          </Text>
          <TouchableOpacity onPress={handleSave} style={styles.saveBtn} activeOpacity={0.7}>
            <Text style={styles.saveBtnText}>CREATE</Text>
          </TouchableOpacity>
        </View>

        <DottedDivider marginVertical={0} />

        <View style={styles.content}>
          {/* Toggle Type Segment */}
          <View style={styles.typeSegment}>
            <TouchableOpacity
              style={[styles.segmentBtn, !isSubCategory && styles.segmentActive]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setIsSubCategory(false);
              }}
            >
              <Text style={[styles.segmentText, !isSubCategory && styles.segmentTextActive]}>
                MAIN CATEGORY
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.segmentBtn, isSubCategory && styles.segmentActive]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setIsSubCategory(true);
              }}
            >
              <Text style={[styles.segmentText, isSubCategory && styles.segmentTextActive]}>
                SUB-CATEGORY
              </Text>
            </TouchableOpacity>
          </View>

          {/* Name Field */}
          <View style={styles.section}>
            <Text style={styles.label}>
              {isSubCategory ? 'SUB-CATEGORY NAME *' : 'CATEGORY NAME *'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={isSubCategory ? 'e.g. DSA Course' : 'e.g. Academics'}
              placeholderTextColor={COLORS.textMuted}
              value={name}
              onChangeText={setName}
              autoFocus
            />
          </View>

          {/* If Sub-category, choose parent Category */}
          {isSubCategory && (
            <View style={styles.section}>
              <Text style={styles.label}>PARENT CATEGORY *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSelectedParentId(cat.id);
                    }}
                  >
                    <NothingBadge label={cat.name} active={selectedParentId === cat.id} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          <View style={{ marginTop: 24 }}>
            <NothingButton title="CONFIRM & ADD" onPress={handleSave} variant="primary" />
          </View>
        </View>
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
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  typeSegment: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: 4,
    marginBottom: 20,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.sm,
  },
  segmentActive: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.accentRed,
    borderWidth: 1,
  },
  segmentText: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    letterSpacing: 1,
    color: COLORS.textMuted,
  },
  segmentTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    letterSpacing: 1.5,
    color: COLORS.textSecondary,
    marginBottom: 8,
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
  chipRow: {
    gap: 8,
  },
});

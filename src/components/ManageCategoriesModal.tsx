import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Category, SubCategory } from '../types';
import { COLORS, FONTS, BORDER_RADIUS } from '../theme/theme';
import { NothingButton } from './common/NothingButton';
import { DottedDivider } from './common/DottedDivider';
import { DeleteConfirmModal } from './DeleteConfirmModal';

interface ManageCategoriesModalProps {
  visible: boolean;
  categories: Category[];
  subCategories: SubCategory[];
  onClose: () => void;
  onUpdateCategories: (categories: Category[]) => void;
  onUpdateSubCategories: (subCategories: SubCategory[]) => void;
  onOpenAddCategoryModal: (parentCatId?: string) => void;
}

export const ManageCategoriesModal: React.FC<ManageCategoriesModalProps> = ({
  visible,
  categories,
  subCategories,
  onClose,
  onUpdateCategories,
  onUpdateSubCategories,
  onOpenAddCategoryModal,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editType, setEditType] = useState<'cat' | 'sub'>('cat');

  // Custom Delete Modal State
  const [deleteModal, setDeleteModal] = useState<{
    visible: boolean;
    type: 'cat' | 'sub';
    id: string;
    name: string;
  }>({
    visible: false,
    type: 'cat',
    id: '',
    name: '',
  });

  if (!visible) return null;

  const handleStartRename = (id: string, currentName: string, type: 'cat' | 'sub') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingId(id);
    setEditName(currentName);
    setEditType(type);
  };

  const handleSaveRename = () => {
    if (!editName.trim() || !editingId) {
      setEditingId(null);
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (editType === 'cat') {
      const updated = categories.map((c) => (c.id === editingId ? { ...c, name: editName.trim() } : c));
      onUpdateCategories(updated);
    } else {
      const updated = subCategories.map((s) => (s.id === editingId ? { ...s, name: editName.trim() } : s));
      onUpdateSubCategories(updated);
    }

    setEditingId(null);
    setEditName('');
  };

  const handleMoveCategory = (index: number, direction: 'up' | 'down') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const list = [...categories];
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;

    onUpdateCategories(list);
  };

  const handleMoveSubCategory = (parentCatId: string, subIndex: number, direction: 'up' | 'down') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const catSubs = subCategories.filter((s) => s.categoryId === parentCatId);
    const targetSubIndex = direction === 'up' ? subIndex - 1 : subIndex + 1;
    if (targetSubIndex < 0 || targetSubIndex >= catSubs.length) return;

    const subA = catSubs[subIndex];
    const subB = catSubs[targetSubIndex];
    const fullList = [...subCategories];
    const idxA = fullList.findIndex((s) => s.id === subA.id);
    const idxB = fullList.findIndex((s) => s.id === subB.id);

    if (idxA !== -1 && idxB !== -1) {
      const temp = fullList[idxA];
      fullList[idxA] = fullList[idxB];
      fullList[idxB] = temp;
      onUpdateSubCategories(fullList);
    }
  };

  // Open custom delete modal
  const promptDelete = (id: string, name: string, type: 'cat' | 'sub') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDeleteModal({
      visible: true,
      type,
      id,
      name,
    });
  };

  const handleConfirmDelete = () => {
    if (deleteModal.type === 'cat') {
      const updatedCats = categories.filter((c) => c.id !== deleteModal.id);
      const updatedSubs = subCategories.filter((s) => s.categoryId !== deleteModal.id);
      onUpdateCategories(updatedCats);
      onUpdateSubCategories(updatedSubs);
    } else {
      const updatedSubs = subCategories.filter((s) => s.id !== deleteModal.id);
      onUpdateSubCategories(updatedSubs);
    }
    setDeleteModal({ visible: false, type: 'cat', id: '', name: '' });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
            <Feather name="x" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>MANAGE CATEGORIES</Text>
          <TouchableOpacity
            onPress={() => onOpenAddCategoryModal()}
            style={styles.addHeaderBtn}
            activeOpacity={0.7}
          >
            <Text style={styles.addHeaderText}>+ NEW</Text>
          </TouchableOpacity>
        </View>

        <DottedDivider marginVertical={0} />

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.subNotice}>
            Create, rename, re-order, or delete your categories and sub-categories below.
          </Text>

          {categories.map((cat, catIdx) => {
            const catSubs = subCategories.filter((s) => s.categoryId === cat.id);
            const isEditingThisCat = editingId === cat.id;

            return (
              <View key={cat.id} style={styles.categoryCard}>
                {/* Main Category Row */}
                <View style={styles.mainCatRow}>
                  <View style={styles.leftInfo}>
                    <View style={styles.redDot} />
                    {isEditingThisCat ? (
                      <View style={styles.inlineRenameBox}>
                        <TextInput
                          style={styles.renameInput}
                          value={editName}
                          onChangeText={setEditName}
                          autoFocus
                          onSubmitEditing={handleSaveRename}
                        />
                        <TouchableOpacity onPress={handleSaveRename} style={styles.checkRenameBtn}>
                          <Feather name="check" size={18} color={COLORS.accentRedLight} />
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <Text style={styles.catName}>{cat.name.toUpperCase()}</Text>
                    )}
                  </View>

                  {!isEditingThisCat && (
                    <View style={styles.actionsRow}>
                      <TouchableOpacity
                        disabled={catIdx === 0}
                        onPress={() => handleMoveCategory(catIdx, 'up')}
                        style={[styles.iconAction, catIdx === 0 && { opacity: 0.3 }]}
                      >
                        <Feather name="chevron-up" size={18} color={COLORS.textSecondary} />
                      </TouchableOpacity>

                      <TouchableOpacity
                        disabled={catIdx === categories.length - 1}
                        onPress={() => handleMoveCategory(catIdx, 'down')}
                        style={[styles.iconAction, catIdx === categories.length - 1 && { opacity: 0.3 }]}
                      >
                        <Feather name="chevron-down" size={18} color={COLORS.textSecondary} />
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleStartRename(cat.id, cat.name, 'cat')}
                        style={styles.iconAction}
                      >
                        <Feather name="edit-2" size={14} color={COLORS.textSecondary} />
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => promptDelete(cat.id, cat.name, 'cat')}
                        style={styles.iconAction}
                      >
                        <Feather name="trash-2" size={14} color={COLORS.textMuted} />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>

                {/* Sub-Categories under this category */}
                <View style={styles.subListContainer}>
                  {catSubs.map((sub, subIdx) => {
                    const isEditingThisSub = editingId === sub.id;

                    return (
                      <View key={sub.id} style={styles.subRow}>
                        <View style={styles.subLeft}>
                          <Text style={styles.subTreeIcon}>└</Text>
                          {isEditingThisSub ? (
                            <View style={styles.inlineRenameBox}>
                              <TextInput
                                style={styles.renameInputSub}
                                value={editName}
                                onChangeText={setEditName}
                                autoFocus
                                onSubmitEditing={handleSaveRename}
                              />
                              <TouchableOpacity onPress={handleSaveRename} style={styles.checkRenameBtn}>
                                <Feather name="check" size={16} color={COLORS.accentRedLight} />
                              </TouchableOpacity>
                            </View>
                          ) : (
                            <Text style={styles.subName}>{sub.name}</Text>
                          )}
                        </View>

                        {!isEditingThisSub && (
                          <View style={styles.actionsRow}>
                            <TouchableOpacity
                              disabled={subIdx === 0}
                              onPress={() => handleMoveSubCategory(cat.id, subIdx, 'up')}
                              style={[styles.iconActionSub, subIdx === 0 && { opacity: 0.3 }]}
                            >
                              <Feather name="chevron-up" size={14} color={COLORS.textMuted} />
                            </TouchableOpacity>

                            <TouchableOpacity
                              disabled={subIdx === catSubs.length - 1}
                              onPress={() => handleMoveSubCategory(cat.id, subIdx, 'down')}
                              style={[
                                styles.iconActionSub,
                                subIdx === catSubs.length - 1 && { opacity: 0.3 },
                              ]}
                            >
                              <Feather name="chevron-down" size={14} color={COLORS.textMuted} />
                            </TouchableOpacity>

                            <TouchableOpacity
                              onPress={() => handleStartRename(sub.id, sub.name, 'sub')}
                              style={styles.iconActionSub}
                            >
                              <Feather name="edit-2" size={12} color={COLORS.textMuted} />
                            </TouchableOpacity>

                            <TouchableOpacity
                              onPress={() => promptDelete(sub.id, sub.name, 'sub')}
                              style={styles.iconActionSub}
                            >
                              <Feather name="trash-2" size={12} color={COLORS.textMuted} />
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>
                    );
                  })}

                  <TouchableOpacity
                    style={styles.addSubInlineBtn}
                    onPress={() => onOpenAddCategoryModal(cat.id)}
                    activeOpacity={0.7}
                  >
                    <Feather name="plus" size={12} color={COLORS.accentRedLight} />
                    <Text style={styles.addSubInlineText}>ADD SUB-CATEGORY TO {cat.name.toUpperCase()}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

          <View style={{ marginTop: 14 }}>
            <NothingButton
              title="+ CREATE NEW MAIN CATEGORY"
              onPress={() => onOpenAddCategoryModal()}
              variant="secondary"
            />
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>

        {/* Custom Nothing OS Delete Confirmation Modal */}
        <DeleteConfirmModal
          visible={deleteModal.visible}
          title={`DELETE ${deleteModal.type === 'cat' ? 'CATEGORY' : 'SUB-CATEGORY'}`}
          message={`Are you sure you want to delete "${deleteModal.name}"? ${
            deleteModal.type === 'cat' ? 'All associated sub-categories will also be removed.' : ''
          }`}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteModal({ visible: false, type: 'cat', id: '', name: '' })}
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
  addHeaderBtn: {
    backgroundColor: COLORS.accentRed,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.sm,
  },
  addHeaderText: {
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
  subNotice: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  categoryCard: {
    backgroundColor: COLORS.surfaceElevated,
    borderColor: COLORS.surfaceBorder,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: 14,
    marginBottom: 12,
  },
  mainCatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  leftInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  redDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accentRed,
    marginRight: 8,
  },
  catName: {
    fontFamily: FONTS.mono,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: COLORS.textPrimary,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconAction: {
    padding: 6,
    marginLeft: 4,
  },
  iconActionSub: {
    padding: 4,
    marginLeft: 2,
  },
  inlineRenameBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 6,
  },
  renameInput: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.accentRed,
    borderWidth: 1.5,
    borderRadius: BORDER_RADIUS.sm,
    height: 42,
    paddingHorizontal: 12,
    paddingVertical: 6,
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 13,
    lineHeight: 18,
    textAlignVertical: 'center',
    flex: 1,
  },
  renameInputSub: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.accentRed,
    borderWidth: 1.5,
    borderRadius: BORDER_RADIUS.sm,
    height: 38,
    paddingHorizontal: 10,
    paddingVertical: 4,
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 12,
    lineHeight: 16,
    textAlignVertical: 'center',
    flex: 1,
  },
  checkRenameBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  subListContainer: {
    marginTop: 10,
    paddingLeft: 14,
    borderLeftWidth: 1,
    borderLeftColor: COLORS.surfaceBorderLight,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    minHeight: 40,
  },
  subLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  subTreeIcon: {
    color: COLORS.textMuted,
    marginRight: 8,
    fontSize: 14,
  },
  subName: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  addSubInlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginTop: 4,
  },
  addSubInlineText: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.accentRedLight,
    marginLeft: 6,
  },
});

import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { COLORS, FONTS, BORDER_RADIUS } from '../theme/theme';
import { NothingButton } from './common/NothingButton';
import { DottedDivider } from './common/DottedDivider';

interface OnboardingModalProps {
  visible: boolean;
  onSave: (name: string, imageUri: string | null) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ visible, onSave }) => {
  const [name, setName] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);

  const handlePickImage = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Permission to access photo library is required!');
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
      console.error('Image picker error:', e);
    }
  };

  const handleComplete = (skipImage = false) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const finalName = name.trim() || 'User';
    const finalImage = skipImage ? null : imageUri;
    onSave(finalName, finalImage);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={() => {}}>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.inner}>
          {/* Header */}
          <View style={styles.topBadge}>
            <View style={styles.redDot} />
            <Text style={styles.badgeText}>SETUP PROFILE • OS (1)</Text>
          </View>

          <Text style={styles.title}>WELCOME TO NOTHING TASKS</Text>
          <Text style={styles.subtitle}>
            Enter your details to personalize your workspace. Everything stays local on your device.
          </Text>

          <DottedDivider marginVertical={20} />

          {/* Profile Image Picker */}
          <View style={styles.avatarSection}>
            <TouchableOpacity style={styles.avatarContainer} onPress={handlePickImage} activeOpacity={0.8}>
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Feather name="camera" size={28} color={COLORS.textSecondary} />
                  <Text style={styles.avatarPickText}>ADD PHOTO</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.imageActions}>
              <TouchableOpacity onPress={handlePickImage} style={styles.pickLink}>
                <Text style={styles.pickLinkText}>
                  {imageUri ? 'CHANGE PHOTO' : 'SELECT FROM GALLERY'}
                </Text>
              </TouchableOpacity>

              {imageUri ? (
                <TouchableOpacity onPress={() => setImageUri(null)} style={styles.removeLink}>
                  <Text style={styles.removeLinkText}>REMOVE</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          {/* Name Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>YOUR NAME</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Alex Vance"
              placeholderTextColor={COLORS.textMuted}
              value={name}
              onChangeText={setName}
              maxLength={30}
              autoCapitalize="words"
            />
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonGroup}>
            <NothingButton
              title="CONTINUE"
              onPress={() => handleComplete(false)}
              variant="primary"
              style={styles.mainBtn}
            />

            <TouchableOpacity
              style={styles.skipBtn}
              onPress={() => handleComplete(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.skipText}>SKIP PHOTO & START</Text>
            </TouchableOpacity>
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
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    justifyContent: 'center',
  },
  topBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  redDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accentRed,
    marginRight: 8,
  },
  badgeText: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    letterSpacing: 1.5,
    color: COLORS.accentRedLight,
  },
  title: {
    fontFamily: FONTS.mono,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  avatarSection: {
    alignItems: 'center',
    marginVertical: 20,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: COLORS.accentRed,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPickText: {
    fontFamily: FONTS.mono,
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  imageActions: {
    flexDirection: 'row',
    marginTop: 12,
    alignItems: 'center',
  },
  pickLink: {
    paddingHorizontal: 8,
  },
  pickLinkText: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: COLORS.textPrimary,
    letterSpacing: 1,
    textDecorationLine: 'underline',
  },
  removeLink: {
    paddingHorizontal: 8,
    marginLeft: 12,
  },
  removeLinkText: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    color: COLORS.accentRedLight,
    letterSpacing: 1,
  },
  inputContainer: {
    marginBottom: 30,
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
    height: 50,
    paddingHorizontal: 16,
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 14,
  },
  buttonGroup: {
    marginTop: 10,
  },
  mainBtn: {
    marginBottom: 14,
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  skipText: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    letterSpacing: 1.5,
    color: COLORS.textMuted,
  },
});

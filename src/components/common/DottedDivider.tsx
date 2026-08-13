import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../../theme/theme';

interface DottedDividerProps {
  color?: string;
  marginVertical?: number;
  style?: object;
}

export const DottedDivider: React.FC<DottedDividerProps> = ({
  color = COLORS.surfaceBorderLight,
  marginVertical = 12,
  style,
}) => {
  return (
    <View style={[styles.container, { marginVertical }, style]}>
      <View style={[styles.line, { borderColor: color }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 1,
    overflow: 'hidden',
  },
  line: {
    width: '100%',
    height: 1,
    borderWidth: 1,
    borderColor: COLORS.surfaceBorderLight,
    borderStyle: 'dashed',
  },
});

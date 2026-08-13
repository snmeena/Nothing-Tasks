import { TextStyle } from 'react-native';

export type ThemeAccentKey = 'red' | 'white' | 'amber' | 'cyan';

export interface ThemeAccent {
  key: ThemeAccentKey;
  name: string;
  primary: string;
  light: string;
  glow: string;
}

export const THEME_ACCENTS: Record<ThemeAccentKey, ThemeAccent> = {
  red: {
    key: 'red',
    name: 'NOTHING RED',
    primary: '#D71921',
    light: '#FF3E4A',
    glow: 'rgba(215, 25, 33, 0.25)',
  },
  white: {
    key: 'white',
    name: 'MONOCHROME WHITE',
    primary: '#FFFFFF',
    light: '#E5E5EA',
    glow: 'rgba(255, 255, 255, 0.25)',
  },
  amber: {
    key: 'amber',
    name: 'MATRIX AMBER',
    primary: '#FFB800',
    light: '#FFD055',
    glow: 'rgba(255, 184, 0, 0.25)',
  },
  cyan: {
    key: 'cyan',
    name: 'GLYPH CYAN',
    primary: '#00E5FF',
    light: '#66F0FF',
    glow: 'rgba(0, 229, 255, 0.25)',
  },
};

export const COLORS = {
  background: '#000000',
  surface: '#121212',
  surfaceElevated: '#1C1C1E',
  surfaceBorder: '#282828',
  surfaceBorderLight: '#3A3A3C',
  
  textPrimary: '#FFFFFF',
  textSecondary: '#8E8E93',
  textMuted: '#55555A',
  
  accentRed: '#D71921',
  accentRedLight: '#FF3E4A',
  accentRedGlow: 'rgba(215, 25, 33, 0.25)',
  
  statusSuccess: '#30D158',
  statusWarning: '#FFD60A',
  statusInfo: '#64D2FF',
  
  badgeBg: '#1A1A1A',
  badgeBorder: '#333333',

  overlay: 'rgba(0, 0, 0, 0.85)',
};

export const FONTS = {
  mono: 'SpaceMono-Regular',
  dot: 'DotGothic16',
};

export const DOT_MATRIX_STYLE: TextStyle = {
  fontFamily: 'SpaceMono-Regular',
  letterSpacing: 1.5,
  textTransform: 'uppercase',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BORDER_RADIUS = {
  sm: 6,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
};

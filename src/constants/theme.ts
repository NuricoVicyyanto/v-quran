export type ThemeMode = 'system' | 'light' | 'dark';

export type AppColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  primary: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  arabic: string;
  danger: string;
  dangerSoft: string;
  success: string;
  tabBar: string;
  overlay: string;
};

const light: AppColors = {
  background: '#F2F2F7',
  surface: '#FFFFFF',
  surfaceMuted: 'rgba(118, 118, 128, 0.12)',
  primary: '#0A84FF',
  primarySoft: 'rgba(10, 132, 255, 0.12)',
  accent: '#0A84FF',
  accentSoft: 'rgba(10, 132, 255, 0.1)',
  text: '#000000',
  textSecondary: '#6C6C70',
  textMuted: '#8E8E93',
  border: '#D1D1D6',
  arabic: '#000000',
  danger: '#FF3B30',
  dangerSoft: 'rgba(255, 59, 48, 0.1)',
  success: '#34C759',
  tabBar: '#FFFFFF',
  overlay: 'rgba(0, 0, 0, 0.4)',
};

const dark: AppColors = {
  background: '#000000',
  surface: '#1C1C1E',
  surfaceMuted: 'rgba(118, 118, 128, 0.24)',
  primary: '#0A84FF',
  primarySoft: 'rgba(10, 132, 255, 0.18)',
  accent: '#0A84FF',
  accentSoft: 'rgba(10, 132, 255, 0.16)',
  text: '#FFFFFF',
  textSecondary: '#AEAEB2',
  textMuted: '#8E8E93',
  border: '#38383A',
  arabic: '#FFFFFF',
  danger: '#FF453A',
  dangerSoft: 'rgba(255, 69, 58, 0.14)',
  success: '#30D158',
  tabBar: '#1C1C1E',
  overlay: 'rgba(0, 0, 0, 0.6)',
};

export const palettes = { light, dark } as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 10,
  lg: 12,
  xl: 16,
  pill: 999,
} as const;

export const typography = {
  largeTitle: 34,
  title: 22,
  headline: 17,
  body: 17,
  subhead: 15,
  footnote: 13,
  caption: 11,
  section: 13,
} as const;

export const ARABIC_FONT = 'LPMQ';
export const ARABIC_SIZE_MIN = 22;
export const ARABIC_SIZE_MAX = 40;
export const ARABIC_SIZE_DEFAULT = 28;
export const TAB_BAR_HEIGHT = 54;
export const SYSTEM_FONT = 'System';

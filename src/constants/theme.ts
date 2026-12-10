export type ThemeMode = 'system' | 'light' | 'cozy' | 'dark';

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
  gold: string;
  goldSoft: string;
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
  gold: '#B08D57',
  goldSoft: 'rgba(176, 141, 87, 0.28)',
  tabBar: '#FFFFFF',
  overlay: 'rgba(0, 0, 0, 0.4)',
};

const cozy: AppColors = {
  background: '#F3EEE4',
  surface: '#FBF7EF',
  surfaceMuted: 'rgba(120, 100, 70, 0.12)',
  primary: '#8A5A3B',
  primarySoft: 'rgba(138, 90, 59, 0.12)',
  accent: '#8A5A3B',
  accentSoft: 'rgba(138, 90, 59, 0.1)',
  text: '#3A3026',
  textSecondary: '#6F5F4D',
  textMuted: '#9A8B78',
  border: '#E3D8C6',
  arabic: '#3A3026',
  danger: '#C24A3F',
  dangerSoft: 'rgba(194, 74, 63, 0.1)',
  success: '#4B7F57',
  gold: '#9B7A45',
  goldSoft: 'rgba(155, 122, 69, 0.3)',
  tabBar: '#FBF7EF',
  overlay: 'rgba(30, 24, 16, 0.4)',
};

const dark: AppColors = {
  background: '#0F1115',
  surface: '#191D24',
  surfaceMuted: 'rgba(255, 255, 255, 0.08)',
  primary: '#4C9AFF',
  primarySoft: 'rgba(76, 154, 255, 0.16)',
  accent: '#4C9AFF',
  accentSoft: 'rgba(76, 154, 255, 0.14)',
  text: '#ECECF2',
  textSecondary: '#AEB2BC',
  textMuted: '#80848F',
  border: '#2A2F38',
  arabic: '#ECECF2',
  danger: '#FF6961',
  dangerSoft: 'rgba(255, 105, 97, 0.14)',
  success: '#4CD97B',
  gold: '#D9B67F',
  goldSoft: 'rgba(217, 182, 127, 0.26)',
  tabBar: '#13161C',
  overlay: 'rgba(0, 0, 0, 0.65)',
};

export const palettes = { light, cozy, dark } as const;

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
export const MAX_CONTENT_WIDTH = 720;
export const SYSTEM_FONT = 'System';

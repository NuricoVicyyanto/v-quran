import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import {
  ARABIC_SIZE_DEFAULT,
  ARABIC_SIZE_MAX,
  ARABIC_SIZE_MIN,
  palettes,
  type AppColors,
  type ThemeMode,
} from '@/constants/theme';
import { DEFAULT_RECITER } from '@/constants/quran';

const STORAGE_KEY = 'vquran.settings.v1';

type StoredSettings = {
  themeMode: ThemeMode;
  arabicSize: number;
  showTranslation: boolean;
  reciterId: string;
};

type SettingsContextValue = StoredSettings & {
  hydrated: boolean;
  isDark: boolean;
  colors: AppColors;
  setThemeMode: (mode: ThemeMode) => void;
  increaseArabicSize: () => void;
  decreaseArabicSize: () => void;
  setShowTranslation: (show: boolean) => void;
  setReciterId: (id: string) => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

const DEFAULT_SETTINGS: StoredSettings = {
  themeMode: 'system',
  arabicSize: ARABIC_SIZE_DEFAULT,
  showTranslation: true,
  reciterId: DEFAULT_RECITER,
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [settings, setSettings] = useState<StoredSettings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);
  const hydratedRef = useRef(false);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        try {
          const stored = JSON.parse(raw) as Partial<StoredSettings>;
          setSettings({
            themeMode:
              stored.themeMode === 'light' || stored.themeMode === 'dark'
                ? stored.themeMode
                : 'system',
            arabicSize:
              typeof stored.arabicSize === 'number'
                ? Math.min(ARABIC_SIZE_MAX, Math.max(ARABIC_SIZE_MIN, stored.arabicSize))
                : DEFAULT_SETTINGS.arabicSize,
            showTranslation:
              typeof stored.showTranslation === 'boolean'
                ? stored.showTranslation
                : DEFAULT_SETTINGS.showTranslation,
            reciterId: stored.reciterId ?? DEFAULT_SETTINGS.reciterId,
          });
        } catch {
          // Ignore corrupted storage and keep the defaults.
        }
      })
      .finally(() => {
        if (!active) return;
        hydratedRef.current = true;
        setHydrated(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const setThemeMode = useCallback((themeMode: ThemeMode) => {
    setSettings((current) => ({ ...current, themeMode }));
  }, []);

  const increaseArabicSize = useCallback(() => {
    setSettings((current) => ({
      ...current,
      arabicSize: Math.min(ARABIC_SIZE_MAX, current.arabicSize + 1),
    }));
  }, []);

  const decreaseArabicSize = useCallback(() => {
    setSettings((current) => ({
      ...current,
      arabicSize: Math.max(ARABIC_SIZE_MIN, current.arabicSize - 1),
    }));
  }, []);

  const setShowTranslation = useCallback((showTranslation: boolean) => {
    setSettings((current) => ({ ...current, showTranslation }));
  }, []);

  const setReciterId = useCallback((reciterId: string) => {
    setSettings((current) => ({ ...current, reciterId }));
  }, []);

  const isDark = settings.themeMode === 'dark' || (settings.themeMode === 'system' && systemScheme === 'dark');
  const colors = palettes[isDark ? 'dark' : 'light'];

  const value = useMemo<SettingsContextValue>(
    () => ({
      ...settings,
      hydrated,
      isDark,
      colors,
      setThemeMode,
      increaseArabicSize,
      decreaseArabicSize,
      setShowTranslation,
      setReciterId,
    }),
    [
      settings,
      hydrated,
      isDark,
      colors,
      setThemeMode,
      increaseArabicSize,
      decreaseArabicSize,
      setShowTranslation,
      setReciterId,
    ],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used within SettingsProvider');
  return context;
}

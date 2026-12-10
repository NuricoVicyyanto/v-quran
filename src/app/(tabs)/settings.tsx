import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { useCallback, useRef } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { IosSwitch } from '@/components/ios-switch';
import { LargeTitle } from '@/components/large-title';
import { MiniScrollbar } from '@/components/mini-scrollbar';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import { Separator } from '@/components/separator';
import {
  ARABIC_SIZE_MAX,
  ARABIC_SIZE_MIN,
  radius,
  spacing,
  typography,
  type ThemeMode,
} from '@/constants/theme';
import { useLibrary } from '@/contexts/library-context';
import { useSettings } from '@/contexts/settings-context';
import { useToast } from '@/contexts/toast-context';
import { useMiniScrollbar } from '@/hooks/use-mini-scrollbar';

const THEMES: {
  value: ThemeMode;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}[] = [
  { value: 'system', label: 'Sistem', icon: 'contrast-outline' },
  { value: 'light', label: 'Terang', icon: 'sunny-outline' },
  { value: 'cozy', label: 'Nyaman', icon: 'leaf-outline' },
  { value: 'dark', label: 'Gelap', icon: 'moon-outline' },
];

export default function SettingsScreen() {
  const {
    colors,
    isDark,
    themeMode,
    setThemeMode,
    arabicSize,
    increaseArabicSize,
    decreaseArabicSize,
    showTranslation,
    setShowTranslation,
  } = useSettings();
  const { resetLibrary } = useLibrary();
  const { showToast } = useToast();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const scrollToOffset = useCallback((offset: number) => {
    scrollRef.current?.scrollTo({ y: offset, animated: false });
  }, []);
  const {
    scrollY,
    contentHeight,
    viewportHeight,
    onScroll,
    onContentSizeChange,
    onLayout,
  } = useMiniScrollbar();

  const version = Constants.expoConfig?.version ?? '1.0.0';
  const selectedBackground = isDark ? '#636366' : '#FFFFFF';

  const chooseTheme = (mode: ThemeMode) => {
    void Haptics.selectionAsync();
    setThemeMode(mode);
  };

  const reset = () => {
    Alert.alert('Hapus data bacaan?', undefined, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          void resetLibrary();
          showToast('Dihapus');
        },
      },
    ]);
  };

  return (
    <Screen>
      <View style={styles.flex}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          onScroll={onScroll}
          onContentSizeChange={onContentSizeChange}
          onLayout={onLayout}
          scrollEventThrottle={16}>
        <LargeTitle>Pengaturan</LargeTitle>

        <SectionHeader title="Tampilan" />
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={styles.themeRow}>
            <Text style={[styles.label, { color: colors.text }]}>Tema</Text>
            <View style={[styles.segment, { backgroundColor: colors.surfaceMuted }]}>
              {THEMES.map((theme) => {
                const selected = themeMode === theme.value;
                return (
                  <Pressable
                    key={theme.value}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => chooseTheme(theme.value)}
                    style={[
                      styles.segmentItem,
                      selected && styles.segmentSelected,
                      selected && { backgroundColor: selectedBackground },
                    ]}>
                    <Ionicons
                      name={theme.icon}
                      size={15}
                      color={selected ? colors.primary : colors.textMuted}
                    />
                    <Text
                      style={[
                        styles.segmentText,
                        { color: selected ? colors.text : colors.textSecondary },
                      ]}>
                      {theme.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Separator inset={spacing.lg} />

          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.text }]}>Teks Arab</Text>
            <View style={styles.stepper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Perkecil teks"
                disabled={arabicSize <= ARABIC_SIZE_MIN}
                onPress={() => {
                  void Haptics.selectionAsync();
                  decreaseArabicSize();
                }}
                style={({ pressed }) => [
                  styles.stepButton,
                  {
                    backgroundColor: colors.surfaceMuted,
                    opacity: arabicSize <= ARABIC_SIZE_MIN ? 0.35 : pressed ? 0.5 : 1,
                  },
                ]}>
                <Text style={[styles.stepText, { color: colors.text }]}>A−</Text>
              </Pressable>
              <Text style={[styles.stepValue, { color: colors.textSecondary }]}>{arabicSize}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Perbesar teks"
                disabled={arabicSize >= ARABIC_SIZE_MAX}
                onPress={() => {
                  void Haptics.selectionAsync();
                  increaseArabicSize();
                }}
                style={({ pressed }) => [
                  styles.stepButton,
                  {
                    backgroundColor: colors.surfaceMuted,
                    opacity: arabicSize >= ARABIC_SIZE_MAX ? 0.35 : pressed ? 0.5 : 1,
                  },
                ]}>
                <Text style={[styles.stepText, { color: colors.text }]}>A+</Text>
              </Pressable>
            </View>
          </View>

          <Separator inset={spacing.lg} />

          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.text }]}>Terjemahan</Text>
            <IosSwitch value={showTranslation} onValueChange={setShowTranslation} />
          </View>
        </View>

        <SectionHeader title="Data" />
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Pressable
            accessibilityRole="button"
            onPress={reset}
            style={({ pressed }) => [
              styles.centerRow,
              { backgroundColor: pressed ? colors.surfaceMuted : 'transparent' },
            ]}>
            <Text style={[styles.label, { color: colors.danger }]}>Hapus data bacaan</Text>
          </Pressable>
        </View>

        <SectionHeader title="Tentang" />
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={styles.row}>
            <Text style={[styles.label, { color: colors.text }]}>Versi</Text>
            <Text style={[styles.value, { color: colors.textSecondary }]}>{version}</Text>
          </View>
        </View>

        <Text style={[styles.ornament, { color: colors.gold }]}>✦</Text>
        </ScrollView>
        <MiniScrollbar
          scrollY={scrollY}
          contentHeight={contentHeight}
          viewportHeight={viewportHeight}
          onScrollTo={scrollToOffset}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    paddingBottom: spacing.xxxl,
  },
  card: {
    marginHorizontal: spacing.lg,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  centerRow: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.lg,
  },
  label: {
    fontSize: typography.body - 1,
    fontWeight: '400',
  },
  value: {
    fontSize: typography.body - 1,
  },
  themeRow: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    gap: spacing.sm,
  },
  segment: {
    flexDirection: 'row',
    borderRadius: radius.sm + 1,
    padding: 2,
  },
  segmentItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 6,
    borderRadius: radius.sm - 1,
  },
  segmentSelected: {
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  segmentText: {
    fontSize: 11,
    fontWeight: '500',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepButton: {
    width: 30,
    height: 28,
    borderRadius: radius.sm - 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: typography.footnote,
    fontWeight: '600',
  },
  stepValue: {
    minWidth: 22,
    textAlign: 'center',
    fontSize: typography.footnote,
    fontVariant: ['tabular-nums'],
  },
  ornament: {
    textAlign: 'center',
    fontSize: 13,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
});
